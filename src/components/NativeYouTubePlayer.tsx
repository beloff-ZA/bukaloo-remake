import { useEffect, useRef, useState } from "react";
import { Check, ExternalLink, Home, Maximize, Minimize, RotateCcw, Share2 } from "lucide-react";
import { track } from "@/lib/analytics";
import { Button } from "@/components/ui/button";
import { loadYouTubeApi } from "@/components/YouTubePlayer";

/** How long to wait for the iframe itself to load before showing the recovery notice. */
export const IFRAME_READY_TIMEOUT_MS = 15000;

/**
 * Poll interval for the player's actual state. Completion is only ever
 * YouTube's own ENDED state (0) — never inferred from time, duration or seeks.
 */
export const STATE_POLL_MS = 500;

/** Truthful messages for YouTube IFrame API error codes. */
export function youTubeErrorMessage(code: number): string {
  switch (code) {
    case 2:
      return "YouTube rejected the video request (error 2: invalid parameter).";
    case 5:
      return "This video can't play in this browser's HTML5 player (error 5).";
    case 100:
      return "This video is unavailable — removed or private (error 100).";
    case 101:
    case 150:
      return `The video owner does not allow this video to play on other websites (error ${code}). Watch it on YouTube instead.`;
    case 153:
      return "YouTube could not identify this website (error 153: missing referrer or player configuration).";
    default:
      return `YouTube reported an error (code ${code}).`;
  }
}

interface Props {
  videoId: string;
  clipKey: string;
  clipLabel: string;
  /** Kept for analytics compatibility. */
  day: number;
  watchUrl: string;
  endScreenUrl?: string;
  endScreenAlt?: string;
  /**
   * Optional YouTube `end` bound, applied only when `videoId` matches exactly,
   * so a replacement video is never accidentally truncated.
   */
  endBound?: EndBound;
  /**
   * Optional second still shown after the end card has been held for
   * `delayMs`, crossfading in. Its link hotspot is positioned in percentages
   * of the image itself (the box always matches the rendered image).
   */
  followUpCard?: FollowUpCard;
}

export interface FollowUpCard {
  url: string;
  alt: string;
  /** Intrinsic pixel size, so the rendered box matches the image exactly. */
  width: number;
  height: number;
  delayMs: number;
  /**
   * Optional warm reveal: a gradient (CSS value) behind the card, an optional
   * blurred decorative duplicate, and a 0.98→1 scale + fade over `durationMs`.
   */
  reveal?: { background: string; blurredBackdrop?: boolean; durationMs: number };
  link: {
    href: string;
    label: string;
    /** Percent of the image: left, top, width, height. */
    rect: { left: number; top: number; width: number; height: number };
  };
}

/** Crossfade duration between the end card and the follow-up card. */
export const FOLLOW_UP_FADE_MS = 700;

export interface EndBound {
  videoId: string;
  endSeconds: number;
}

/** The end bound that applies to `videoId`, or null. */
export function activeEndSeconds(videoId: string, bound?: EndBound): number | null {
  return bound && bound.videoId === videoId && bound.endSeconds > 0 ? bound.endSeconds : null;
}

interface ApiPlayer {
  playVideo: () => void;
  seekTo: (s: number, a: boolean) => void;
  loadVideoById?: (o: { videoId: string; startSeconds?: number; endSeconds?: number }) => void;
  unMute: () => void;
  destroy: () => void;
  pauseVideo?: () => void;
  getCurrentTime?: () => number;
  getDuration?: () => number;
  getPlayerState?: () => number;
}

/**
 * Immersive player built on a React-owned native YouTube iframe. The iframe's
 * own controls are always reachable — nothing covers it while it is shown —
 * and the IFrame API is only an enhancement (completion, replay, analytics).
 */
export function NativeYouTubePlayer({
  videoId,
  clipKey,
  clipLabel,
  day,
  watchUrl,
  endScreenUrl,
  endScreenAlt = "End card",
  endBound,
  followUpCard,
}: Props) {
  const endSeconds = activeEndSeconds(videoId, endBound);
  const screenRef = useRef<HTMLElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const playerRef = useRef<ApiPlayer | null>(null);
  const [origin, setOrigin] = useState<string | null>(null);
  const [frameKey, setFrameKey] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [slow, setSlow] = useState(false);
  const [errorCode, setErrorCode] = useState<number | null>(null);
  const [ended, setEnded] = useState(false);
  const [copied, setCopied] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [showFollowUp, setShowFollowUp] = useState(false);
  const trackKey = clipKey;

  useEffect(() => setOrigin(window.location.origin), []);

  useEffect(() => {
    const update = () => setFullscreen(document.fullscreenElement === screenRef.current);
    document.addEventListener("fullscreenchange", update);
    return () => document.removeEventListener("fullscreenchange", update);
  }, []);

  // Iframe readiness watchdog: never strand the visitor without a way out.
  useEffect(() => {
    if (!origin || loaded) return;
    setSlow(false);
    const t = setTimeout(() => setSlow(true), IFRAME_READY_TIMEOUT_MS);
    return () => clearTimeout(t);
  }, [origin, loaded, frameKey]);

  // Retired API instances are destroyed only after React has committed the
  // replacement iframe, so YT never removes a node React still owns.
  const retiredRef = useRef<ApiPlayer[]>([]);
  const attachedFrameRef = useRef<HTMLIFrameElement | null>(null);

  const completedRef = useRef(false);
  /** ENDED is accepted only after playback (re)started; stale ENDED after site Replay is ignored. */
  const armedRef = useRef(true);
  const monitorRef = useRef<ReturnType<typeof setInterval> | null>(null);

  function stopMonitor() {
    if (monitorRef.current) clearInterval(monitorRef.current);
    monitorRef.current = null;
  }

  /** Site Replay / reload: clear the latch and wait for real new playback before trusting ENDED. */
  function resetCompletion(armed: boolean) {
    completedRef.current = false;
    armedRef.current = armed;
  }

  function pause(player: ApiPlayer | null) {
    try {
      player?.pauseVideo?.();
    } catch {
      /* ignore */
    }
  }

  /** Single idempotent handler for YouTube's actual ENDED state (event, onReady or poll). */
  function handleEnded(player: ApiPlayer | null) {
    if (completedRef.current || !armedRef.current) return;
    completedRef.current = true;
    pause(player);
    setEnded(true);
    try {
      window.localStorage.setItem(`buka-clip-watched-${clipKey}`, "1");
    } catch {
      /* storage unavailable */
    }
    track("video_complete", { dayNumber: day, key: trackKey });
  }

  function readState(player: ApiPlayer): number | null {
    try {
      const v = Number(player.getPlayerState?.());
      return Number.isFinite(v) ? v : null;
    } catch {
      return null;
    }
  }

  function startMonitor(player: ApiPlayer, isCurrent: () => boolean) {
    stopMonitor();
    monitorRef.current = setInterval(() => {
      if (!isCurrent() || completedRef.current) return;
      if (readState(player) === 0) handleEnded(player);
    }, STATE_POLL_MS);
  }

  function destroyRetired() {
    const retired = retiredRef.current.splice(0);
    for (const p of retired) {
      try {
        p.destroy();
      } catch {
        /* iframe already removed by React */
      }
    }
  }

  useEffect(() => {
    destroyRetired();
  }, [frameKey]);

  useEffect(
    () => () => {
      stopMonitor();
      if (playerRef.current) retiredRef.current.push(playerRef.current);
      playerRef.current = null;
      attachedFrameRef.current = null;
      destroyRetired();
    },
    [],
  );

  function attachApi() {
    const frame = iframeRef.current;
    // Synchronous per-frame guard: repeated load events never create duplicates.
    if (!frame || attachedFrameRef.current === frame) return;
    attachedFrameRef.current = frame;
    const isCurrent = () => iframeRef.current === frame && attachedFrameRef.current === frame;
    loadYouTubeApi()
      .then(() => {
        if (!window.YT?.Player || !isCurrent()) return;
        // Attach to the existing iframe; the native player keeps working if this fails.
        const player = new window.YT.Player(frame as unknown as HTMLElement, {
          videoId,
          events: {
            onReady: () => {
              if (!isCurrent()) return;
              if (readState(player) === 0) handleEnded(player);
            },
            onStateChange: (e) => {
              if (!isCurrent()) return;
              if (e.data === 1) {
                // Completion stays latched: never resume hidden playback behind the end card.
                if (completedRef.current) {
                  pause(player);
                  return;
                }
                armedRef.current = true;
                setErrorCode(null);
                track("video_play", { dayNumber: day, key: trackKey });
              } else if (e.data === 0) {
                handleEnded(player);
              }
            },
            onError: (e) => {
              if (!isCurrent()) return;
              setErrorCode(typeof e.data === "number" ? e.data : -1);
            },
          },
        }) as unknown as ApiPlayer;
        if (isCurrent()) {
          playerRef.current = player;
          startMonitor(player, isCurrent);
        } else retiredRef.current.push(player);
      })
      .catch(() => {
        /* API unavailable: native iframe controls still work. */
      });
  }

  function handleLoad() {
    setLoaded(true);
    setSlow(false);
    attachApi();
  }

  function handlePlayAgain() {
    track("video_replay", { dayNumber: day, key: trackKey });
    resetCompletion(false);
    setEnded(false);
    setErrorCode(null);
    const p = playerRef.current;
    if (p) {
      try {
        // seekTo can clear the end bound, so reload the same video with it re-applied.
        if (endSeconds !== null && typeof p.loadVideoById === "function") {
          p.loadVideoById({ videoId, startSeconds: 0, endSeconds });
        } else {
          p.seekTo(0, true);
        }
        p.unMute();
        p.playVideo();
        return;
      } catch {
        /* fall through to reload */
      }
    }
    reloadFrame();
  }

  function reloadFrame() {
    stopMonitor();
    resetCompletion(true);
    if (playerRef.current) retiredRef.current.push(playerRef.current);
    playerRef.current = null;
    attachedFrameRef.current = null;
    setLoaded(false);
    setSlow(false);
    setErrorCode(null);
    setEnded(false);
    setFrameKey((k) => k + 1);
  }

  async function handleShare() {
    track("share", { dayNumber: day, key: trackKey });
    const url = `https://youtu.be/${videoId}`;
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ url });
        return;
      } catch (err) {
        if ((err as Error)?.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      window.prompt("Copy this link to share:", url);
    }
  }

  function handleFullscreen() {
    const el = screenRef.current;
    if (!el) return;
    if (document.fullscreenElement) void document.exitFullscreen?.().catch(() => {});
    else void el.requestFullscreen?.().catch(() => {});
  }

  const showEndCard = ended && Boolean(endScreenUrl || followUpCard);

  // Hold the end card, then reveal the follow-up. Leaving the end card
  // (replay, reload) or unmounting clears the timer and resets the sequence.
  const followUpDelay = followUpCard?.delayMs;
  useEffect(() => {
    if (!showEndCard || followUpDelay === undefined) {
      setShowFollowUp(false);
      return;
    }
    const t = setTimeout(() => setShowFollowUp(true), followUpDelay);
    return () => clearTimeout(t);
  }, [showEndCard, followUpDelay]);
  // Captions: `cc_load_policy=0` is YouTube's documented *request* to start without
  // captions, and nothing here forces them on (never cc_load_policy=1, never
  // loadModule('captions'), never a forced track). It is a request, not a guarantee:
  // for the Souk clip YouTube renders its auto-generated English track anyway, and no
  // supported setting or API call (unloadModule('captions'), setOption('captions',
  // 'track', ...), cc_lang_pref, hl, cc=0, the nocookie host) was found to suppress it.
  // The only reliable fix is removing that auto-generated track on the video itself.
  // The captions module is deliberately never unloaded, so the viewer's own CC control
  // stays available for anyone who wants captions.
  const src = origin
    ? `https://www.youtube.com/embed/${videoId}?enablejsapi=1&autoplay=1&playsinline=1&controls=1&loop=0&cc_load_policy=0${endSeconds !== null ? `&end=${endSeconds}` : ""}&rel=0&modestbranding=1&origin=${encodeURIComponent(origin)}`
    : null;
  const notice =
    errorCode !== null
      ? youTubeErrorMessage(errorCode)
      : slow
        ? "The video is taking a while to load."
        : null;

  const btn =
    "h-auto min-h-10 border border-accent/50 bg-video-screen text-accent hover:bg-accent/15 focus-visible:ring-2 focus-visible:ring-accent";

  return (
    <section
      ref={screenRef}
      aria-label={clipLabel}
      className="relative flex h-dvh w-screen flex-col overflow-hidden bg-video-screen text-night-fg"
    >
      {/* Slim control row — occupies its own layout space, never overlays the player. */}
      <div
        data-testid="player-control-row"
        className="flex w-full shrink-0 items-center justify-between gap-2 border-b border-night-border bg-video-screen px-3 pt-[max(0.375rem,env(safe-area-inset-top))] pb-1.5"
      >
        <a
          href={watchUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-w-0 items-center gap-1.5 rounded-md border border-accent/50 px-3 py-1.5 text-xs text-accent hover:underline focus-visible:outline-2 focus-visible:outline-accent"
        >
          <ExternalLink className="h-3.5 w-3.5 shrink-0" /> Watch on YouTube
        </a>
        <Button
          type="button"
          onClick={handleFullscreen}
          aria-label={fullscreen ? "Exit fullscreen" : "Enter fullscreen"}
          size="icon"
          className="h-8 w-8 shrink-0 border border-accent/50 bg-video-screen text-accent hover:bg-accent/15"
        >
          {fullscreen ? <Minimize /> : <Maximize />}
        </Button>
      </div>
      {notice && !showEndCard && (
        <p
          role="alert"
          className="w-full shrink-0 bg-video-screen px-3 py-1.5 text-xs text-night-fg"
        >
          {notice}
          {slow && errorCode === null && (
            <button type="button" onClick={reloadFrame} className="ml-2 text-accent underline">
              Reload
            </button>
          )}
        </p>
      )}

      <div className="relative min-h-0 w-full flex-1">
        {src && (
          <iframe
            key={frameKey}
            ref={iframeRef}
            src={src}
            title={clipLabel}
            onLoad={handleLoad}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            className={`absolute inset-0 h-full w-full border-0 ${showEndCard ? "invisible" : ""}`}
            aria-hidden={showEndCard}
          />
        )}
        {showEndCard && endScreenUrl && (
          <img
            src={endScreenUrl}
            alt={endScreenAlt}
            aria-hidden={showFollowUp || undefined}
            style={{ transitionDuration: `${FOLLOW_UP_FADE_MS}ms` }}
            className={`absolute inset-0 h-full w-full object-contain transition-opacity ease-in-out motion-reduce:transition-none ${showFollowUp ? "opacity-0" : "opacity-100"}`}
          />
        )}
        {showEndCard && followUpCard?.reveal && (
          <div
            aria-hidden
            data-testid="follow-up-backdrop"
            style={{ background: followUpCard.reveal.background, transitionDuration: `${followUpCard.reveal.durationMs}ms` }}
            className={`pointer-events-none absolute inset-0 overflow-hidden transition-opacity ease-out motion-reduce:transition-none ${showFollowUp ? "opacity-100" : "opacity-0"}`}
          >
            {followUpCard.reveal.blurredBackdrop && (
              <img src={followUpCard.url} alt="" className="h-full w-full scale-110 object-cover opacity-35 blur-2xl" />
            )}
          </div>
        )}
        {showEndCard && followUpCard && (
          <div
            data-testid="follow-up-card"
            aria-hidden={!showFollowUp}
            style={{ transitionDuration: `${followUpCard.reveal?.durationMs ?? FOLLOW_UP_FADE_MS}ms`, containerType: "size" }}
            className={`absolute inset-0 flex items-center justify-center transition-opacity ${followUpCard.reveal ? "ease-out" : "ease-in-out"} motion-reduce:transition-none ${showFollowUp ? "opacity-100" : "pointer-events-none opacity-0"}`}
          >
            {/* Box sized exactly to the contained image, so the hotspot never drifts into letterboxing. */}
            <div
              data-testid="follow-up-frame"
              className={`relative ${followUpCard.reveal ? `transition-transform ease-out motion-reduce:transform-none motion-reduce:transition-none ${showFollowUp ? "scale-100" : "scale-[0.98]"}` : ""}`}
              style={{
                transitionDuration: followUpCard.reveal ? `${followUpCard.reveal.durationMs}ms` : undefined,
                width: `min(100cqw, calc(100cqh * ${followUpCard.width} / ${followUpCard.height}))`,
                height: `min(100cqh, calc(100cqw * ${followUpCard.height} / ${followUpCard.width}))`,
              }}
            >
              <img
                src={followUpCard.url}
                alt={followUpCard.alt}
                width={followUpCard.width}
                height={followUpCard.height}
                className="absolute inset-0 h-full w-full"
              />
              <a
                href={followUpCard.link.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={followUpCard.link.label}
                tabIndex={showFollowUp ? 0 : -1}
                style={{
                  left: `${followUpCard.link.rect.left}%`,
                  top: `${followUpCard.link.rect.top}%`,
                  width: `${followUpCard.link.rect.width}%`,
                  height: `${followUpCard.link.rect.height}%`,
                }}
                className="absolute cursor-pointer rounded-md focus-visible:outline-4 focus-visible:outline-accent"
              />
            </div>
          </div>
        )}
      </div>

      {/* Persistent bottom action bar — in layout flow, below the player. */}
      <nav
        aria-label="Video actions"
        className={`grid w-full shrink-0 gap-2 border-t border-night-border bg-video-screen px-3 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-5 ${showEndCard ? "grid-cols-3" : "grid-cols-2"}`}
      >
        <Button type="button" size="sm" onClick={handlePlayAgain} className={btn}>
          <RotateCcw /> {showEndCard ? "Play again" : "Replay"}
        </Button>
        {showEndCard && (
          <Button type="button" size="sm" onClick={handleShare} className={btn}>
            {copied ? <Check /> : <Share2 />} {copied ? "Link copied" : "Share"}
          </Button>
        )}
        <a
          href="/"
          className={`inline-flex items-center justify-center gap-2 rounded-md px-3 text-sm font-medium [&_svg]:size-4 ${btn}`}
        >
          <Home /> Return to home
        </a>
      </nav>
    </section>
  );
}
