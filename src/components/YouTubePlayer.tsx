import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Loader2,
  Play,
  RotateCcw,
  Share2,
  Map as MapIcon,
  Check,
  Link2,
  Maximize,
  Minimize,
} from "lucide-react";
import { track } from "@/lib/analytics";
import { Button } from "@/components/ui/button";

declare global {
  interface Window {
    YT?: {
      Player: new (
        el: HTMLElement,
        opts: {
          videoId: string;
          playerVars?: Record<string, string | number>;
          events?: {
            onReady?: () => void;
            onStateChange?: (e: { data: number }) => void;
            onError?: (e: { data: number }) => void;
            onAutoplayBlocked?: () => void;
          };
        },
      ) => YTPlayerInstance;
      PlayerState?: { ENDED: number };
      ready?: (cb: () => void) => void;
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

interface YTPlayerInstance {
  playVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  mute: () => void;
  unMute: () => void;
  destroy: () => void;
}

/** How long to wait for the YouTube IFrame API before showing a retry. */
export const YT_API_TIMEOUT_MS = 10000;

let apiPromise: Promise<void> | null = null;

/**
 * Loads the YouTube IFrame API once. A blocked/failed script or a timeout
 * rejects and clears the cache so a later tap can retry cleanly.
 */
export function loadYouTubeApi(timeoutMs = YT_API_TIMEOUT_MS): Promise<void> {
  if (typeof window !== "undefined" && window.YT?.Player) return Promise.resolve();
  if (apiPromise) return apiPromise;
  const p = new Promise<void>((resolve, reject) => {
    let settled = false;
    const done = (err?: Error) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (err) reject(err);
      else resolve();
    };
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prev?.();
      done();
    };
    const timer = setTimeout(() => done(new Error("YouTube API timed out")), timeoutMs);
    document.querySelectorAll('script[data-yt-api="1"]').forEach((s) => s.remove());
    const tag = document.createElement("script");
    tag.src = "https://www.youtube.com/iframe_api";
    tag.async = true;
    tag.dataset.ytApi = "1";
    tag.onerror = () => done(new Error("YouTube API failed to load"));
    document.head.appendChild(tag);
  });
  apiPromise = p;
  p.catch(() => {
    if (apiPromise === p) apiPromise = null;
  });
  return p;
}

/** Test-only: reset the module-level loader cache. */
export function __resetYouTubeApiForTests() {
  apiPromise = null;
}

type PlayerStatus = "idle" | "loading" | "ready" | "playing" | "ended" | "error";

interface YouTubePlayerProps {
  videoId: string;
  day: number;
  title: string;
  /** Called when the visitor chooses to return to the journey for this day. */
  onContinue: () => void;
  /** Override for the Continue button label. */
  continueLabel?: string;
  /** Edge-to-edge meeting demo; keeps standard Ramadan player unchanged. */
  immersive?: boolean;
  /** Attempt immediate audible playback; blocked browsers retain a Play fallback. */
  autoPlay?: boolean;
  /** Optional static portrait displayed in place of the iframe after playback, only in immersive mode. */
  endScreenUrl?: string;
  endScreenAlt?: string;
  /** Optional id separating completion marker/analytics from the Day clips. Defaults to `clip-${day}`. */
  clipKey?: string;
  /** Optional accessible name for the clip. Defaults to `Day ${day} clip`. */
  clipLabel?: string;
  /** Optional public YouTube link shown when playback fails. */
  watchUrl?: string;
}

const completionKey = (day: number, clipKey?: string) =>
  clipKey ? `buka-clip-watched-${clipKey}` : `buka-clip-watched-day-${day}`;

/**
 * Keyed wrapper: any change of day or video remounts the player, so status,
 * completion, copied state, the YT instance and its host element all reset.
 */
export function YouTubePlayer(props: YouTubePlayerProps) {
  return <YouTubePlayerInner key={`${props.clipKey ?? props.day}:${props.videoId}`} {...props} />;
}

function YouTubePlayerInner({
  videoId,
  day,
  onContinue,
  continueLabel = "Continue to the Ramadan Journey",
  immersive = false,
  autoPlay = false,
  endScreenUrl,
  endScreenAlt = "Day 1 Ramadan end card",
  clipKey,
  clipLabel,
  watchUrl,
}: YouTubePlayerProps) {
  const screenRef = useRef<HTMLElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const mountedRef = useRef(true);
  const [status, setStatus] = useState<PlayerStatus>("idle");
  const [completed, setCompleted] = useState(false);
  const [copied, setCopied] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [fullscreenUnavailable, setFullscreenUnavailable] = useState(false);

  useEffect(() => {
    if (!immersive) return;
    const update = () => setFullscreen(document.fullscreenElement === screenRef.current);
    document.addEventListener("fullscreenchange", update);
    return () => document.removeEventListener("fullscreenchange", update);
  }, [immersive]);

  function handleFullscreen() {
    const element = screenRef.current;
    if (!element) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen?.().catch(() => setFullscreenUnavailable(true));
    } else if (element.requestFullscreen) {
      // Must be called synchronously within this direct click gesture.
      void element.requestFullscreen().catch(() => setFullscreenUnavailable(true));
    } else {
      setFullscreenUnavailable(true);
    }
  }

  // Per-browser/per-day completion marker for the manual replay label.
  useEffect(() => {
    try {
      setCompleted(window.localStorage.getItem(completionKey(day, clipKey)) === "1");
    } catch {
      /* storage unavailable */
    }
  }, [day, clipKey]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      try {
        playerRef.current?.destroy();
      } catch {
        /* already gone */
      }
      playerRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (autoPlay) void mountPlayer();
  }, [autoPlay]);

  async function mountPlayer() {
    if (playerRef.current) {
      playerRef.current.seekTo(0, true);
      try {
        playerRef.current.unMute();
      } catch {
        /* ignore */
      }
      playerRef.current.playVideo();
      return;
    }
    setStatus("loading");
    try {
      await loadYouTubeApi();
    } catch {
      if (mountedRef.current) setStatus("error");
      return;
    }
    const container = containerRef.current;
    if (!mountedRef.current || !container || !window.YT?.Player) {
      if (mountedRef.current) setStatus("error");
      return;
    }
    // The API replaces its host node with an iframe, so give it a fresh
    // node React doesn't own — safe across retries and remounts.
    container.replaceChildren();
    const host = document.createElement("div");
    host.className = "h-full w-full";
    container.appendChild(host);
    try {
      playerRef.current = new window.YT.Player(host, {
        videoId,
        playerVars: {
          rel: 0,
          modestbranding: 1,
          playsinline: 1,
          autoplay: 1,
          loop: 0,
          // Captions must never appear on their own.
          cc_load_policy: 0,
          ...(immersive ? { fs: 0 } : {}),
          mute: 0,
          origin: window.location.origin,
        },
        events: {
          onReady: () => {
            setStatus((s) => (s === "loading" ? "ready" : s));
            // Always play with sound; never start muted.
            try {
              playerRef.current?.unMute();
            } catch {
              /* ignore */
            }
            playerRef.current?.playVideo();
            // If the browser blocked playback, return to the tap button.
            setTimeout(() => {
              if (mountedRef.current) setStatus((s) => (s === "ready" ? "idle" : s));
            }, 3000);
          },
          onStateChange: (e) => {
            if (e.data === 1) setStatus("playing");
            else if (e.data === 0) {
              setStatus("ended");
              setCompleted(true);
              try {
                window.localStorage.setItem(completionKey(day, clipKey), "1");
              } catch {
                /* storage unavailable */
              }
              track("video_complete", { dayNumber: day, key: trackKey });
            }
          },
          onError: () => {
            try {
              playerRef.current?.destroy();
            } catch {
              /* ignore */
            }
            playerRef.current = null;
            setStatus("error");
          },
          onAutoplayBlocked: () => {
            if (mountedRef.current) setStatus("idle");
          },
        },
      });
    } catch {
      playerRef.current = null;
      setStatus("error");
    }
  }

  function handlePlay() {
    track("video_play", { dayNumber: day, key: trackKey });
    void mountPlayer();
  }

  function handlePlayAgain() {
    track("video_replay", { dayNumber: day, key: trackKey });
    setStatus("playing");
    void mountPlayer();
  }

  async function handleShare() {
    track("share", { dayNumber: day, key: trackKey });
    // Share only the day's direct YouTube link — never the page text payload.
    const url = `https://youtu.be/${videoId}`;
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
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

  const trackKey = clipKey ?? `clip-${day}`;
  const label = clipLabel ?? `Day ${day} clip`;
  const showActions = status === "ended";
  const showEndCard = immersive && Boolean(endScreenUrl) && showActions;

  return (
    <section
      ref={screenRef}
      aria-label={clipLabel ?? `Day ${day} video clip`}
      className={
        immersive
          ? "relative flex h-dvh w-screen flex-col overflow-hidden bg-video-screen text-night-fg"
          : "flex w-full flex-col items-center gap-5"
      }
    >
      <div
        className={
          immersive
            ? "relative min-h-0 w-full flex-1 bg-video-screen"
            : "relative w-full max-w-xl overflow-hidden rounded-2xl border border-night-border bg-video-screen/60"
        }
      >
        <div className={immersive ? "relative h-full w-full" : "relative w-full aspect-video"}>
          <div
            ref={containerRef}
            className={`absolute inset-0 h-full w-full ${showEndCard ? "invisible" : ""}`}
            aria-hidden={showEndCard}
          />

          {showEndCard && (
            <img
              src={endScreenUrl}
              alt={endScreenAlt}
              className="absolute inset-0 h-full w-full object-contain"
            />
          )}

          {(status === "idle" || status === "loading" || status === "error") && (
            <Button
              type="button"
              onClick={handlePlay}
              disabled={status === "loading"}
              aria-label={
                status === "error"
                  ? `Retry the ${label}`
                  : completed
                    ? `Replay the ${label}`
                    : `Play the ${label}`
              }
              className={
                immersive
                  ? "absolute inset-0 z-10 flex h-full w-full flex-col items-center justify-center gap-3 rounded-none bg-video-screen/70 text-accent hover:bg-video-screen/60"
                  : "absolute inset-0 flex h-full w-full flex-col items-center justify-center gap-3 rounded-none bg-night-deep/70 text-accent hover:bg-night-deep/60"
              }
            >
              {status === "loading" ? (
                <Loader2 className="h-10 w-10 animate-spin" />
              ) : status === "error" ? (
                <>
                  <AlertTriangle className="h-8 w-8" />
                  <span className="px-6 text-sm text-night-fg/85">
                    The clip could not be loaded. Tap to try again.
                  </span>
                </>
              ) : (
                <>
                  <span className="flex h-16 w-16 items-center justify-center rounded-full border border-accent/60 bg-accent/10">
                    <Play className="h-7 w-7 translate-x-0.5" />
                  </span>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.3em] text-accent/85">
                    {completed ? "Play again" : immersive ? "Play" : "Tap to play today's clip"}
                  </span>
                </>
              )}
            </Button>
          )}

          {status === "error" && watchUrl && (
            <a
              href={watchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="absolute bottom-6 left-1/2 z-20 -translate-x-1/2 rounded-md border border-accent/50 bg-video-screen/90 px-4 py-2 text-sm text-accent underline-offset-4 hover:underline"
            >
              Watch on YouTube
            </a>
          )}
        </div>
      </div>

      {immersive && !showEndCard && (
        <div className="absolute right-4 top-4 z-20">
          <Button
            type="button"
            onClick={handleFullscreen}
            aria-label={fullscreen ? "Exit fullscreen" : "Enter fullscreen"}
            title={fullscreen ? "Exit fullscreen" : "Enter fullscreen"}
            size="icon"
            className="border border-accent/50 bg-video-screen/85 text-accent hover:bg-video-screen"
          >
            {fullscreen ? <Minimize /> : <Maximize />}
          </Button>
          {fullscreenUnavailable && (
            <p role="status" className="mt-2 max-w-36 bg-video-screen/85 p-2 text-xs text-night-fg">
              Fullscreen is unavailable here.
            </p>
          )}
        </div>
      )}

      {showEndCard && (
        <div
          role="group"
          aria-label="End card actions"
          className="grid w-full shrink-0 grid-cols-1 gap-2 border-t border-night-border bg-video-screen px-3 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:grid-cols-3 sm:px-5 sm:pt-3"
        >
          <Button
            type="button"
            size="sm"
            onClick={handlePlayAgain}
            className="h-auto min-h-10 min-w-0 whitespace-normal border border-accent/50 bg-video-screen px-2 py-2 text-center leading-tight text-accent hover:bg-accent/15"
          >
            <RotateCcw /> Play Again
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={handleShare}
            className="h-auto min-h-10 min-w-0 whitespace-normal border border-accent/50 bg-video-screen px-2 py-2 text-center leading-tight text-accent hover:bg-accent/15"
          >
            {copied ? <Check /> : <Share2 />} {copied ? "Link copied" : "Share"}
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={onContinue}
            className="h-auto min-h-10 min-w-0 whitespace-normal border border-accent/50 bg-video-screen px-2 py-2 text-center leading-tight text-accent hover:bg-accent/15"
          >
            <MapIcon /> Ramadan Journey
          </Button>
        </div>
      )}

      {showActions && !showEndCard && (
        <div
          className={
            immersive
              ? "absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 bg-video-screen/85 px-4 text-center"
              : "flex flex-col items-center gap-4"
          }
          role="group"
          aria-label="Clip finished — choose what to do next"
        >
          <p className="text-[10px] font-semibold uppercase text-gold-etched">Clip finished</p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button
              type="button"
              onClick={handlePlayAgain}
              className="border border-accent/50 bg-video-screen/80 text-accent hover:bg-accent/15"
            >
              <RotateCcw className="h-4 w-4" />
              Play Again
            </Button>
            {!immersive && (
              <Button
                type="button"
                onClick={onContinue}
                className="border border-accent/50 bg-video-screen/80 text-accent hover:bg-accent/15"
              >
                <MapIcon className="h-4 w-4" />
                {continueLabel}
              </Button>
            )}
            <Button
              type="button"
              onClick={handleShare}
              className="border border-accent/50 bg-video-screen/80 text-accent hover:bg-accent/15"
            >
              {copied ? <Check className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
              {copied ? "Link copied" : "Share"}
            </Button>
          </div>
          {copied && (
            <p role="status" className="inline-flex items-center gap-1.5 text-xs text-night-muted">
              <Link2 className="h-3.5 w-3.5" /> Link copied to your clipboard.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
