import { useEffect, useRef, useState } from "react";
import {
  Check,
  ExternalLink,
  Map as MapIcon,
  Maximize,
  Minimize,
  RotateCcw,
  Share2,
} from "lucide-react";
import { track } from "@/lib/analytics";
import { Button } from "@/components/ui/button";
import { loadYouTubeApi } from "@/components/YouTubePlayer";

/** How long to wait for the iframe itself to load before showing the recovery notice. */
export const IFRAME_READY_TIMEOUT_MS = 15000;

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
  onContinue: () => void;
}

interface ApiPlayer {
  playVideo: () => void;
  seekTo: (s: number, a: boolean) => void;
  unMute: () => void;
  destroy: () => void;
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
  onContinue,
}: Props) {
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
            onStateChange: (e) => {
              if (!isCurrent()) return;
              if (e.data === 1) {
                setErrorCode(null);
                track("video_play", { dayNumber: day, key: trackKey });
              } else if (e.data === 0) {
                setEnded(true);
                try {
                  window.localStorage.setItem(`buka-clip-watched-${clipKey}`, "1");
                } catch {
                  /* storage unavailable */
                }
                track("video_complete", { dayNumber: day, key: trackKey });
              }
            },
            onError: (e) => {
              if (!isCurrent()) return;
              setErrorCode(typeof e.data === "number" ? e.data : -1);
            },
          },
        }) as unknown as ApiPlayer;
        if (isCurrent()) playerRef.current = player;
        else retiredRef.current.push(player);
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
    setEnded(false);
    setErrorCode(null);
    const p = playerRef.current;
    if (p) {
      try {
        p.seekTo(0, true);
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

  const showEndCard = ended && Boolean(endScreenUrl);
  const src = origin
    ? `https://www.youtube.com/embed/${videoId}?enablejsapi=1&autoplay=1&playsinline=1&controls=1&rel=0&modestbranding=1&origin=${encodeURIComponent(origin)}`
    : null;
  const notice =
    errorCode !== null
      ? youTubeErrorMessage(errorCode)
      : slow
        ? "The video is taking a while to load."
        : null;

  return (
    <section
      ref={screenRef}
      aria-label={clipLabel}
      className="relative flex h-dvh w-screen flex-col overflow-hidden bg-video-screen text-night-fg"
    >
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
        {showEndCard && (
          <img
            src={endScreenUrl}
            alt={endScreenAlt}
            className="absolute inset-0 h-full w-full object-contain"
          />
        )}
      </div>

      {!showEndCard && (
        <>
          {/* Small corner controls only — never over the player's centre or bottom controls. */}
          <div className="absolute left-3 top-3 z-20 flex max-w-[70%] flex-col items-start gap-2">
            <a
              href={watchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-md border border-accent/50 bg-video-screen/85 px-3 py-1.5 text-xs text-accent hover:underline"
            >
              <ExternalLink className="h-3.5 w-3.5" /> Watch on YouTube
            </a>
            {notice && (
              <p role="alert" className="rounded-md bg-video-screen/90 p-2 text-xs text-night-fg">
                {notice}
                {slow && errorCode === null && (
                  <button
                    type="button"
                    onClick={reloadFrame}
                    className="ml-2 text-accent underline"
                  >
                    Reload
                  </button>
                )}
              </p>
            )}
          </div>
          <div className="absolute right-3 top-3 z-20">
            <Button
              type="button"
              onClick={handleFullscreen}
              aria-label={fullscreen ? "Exit fullscreen" : "Enter fullscreen"}
              size="icon"
              className="border border-accent/50 bg-video-screen/85 text-accent hover:bg-video-screen"
            >
              {fullscreen ? <Minimize /> : <Maximize />}
            </Button>
          </div>
        </>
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
            className="h-auto min-h-10 border border-accent/50 bg-video-screen text-accent hover:bg-accent/15"
          >
            <RotateCcw /> Play Again
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={handleShare}
            className="h-auto min-h-10 border border-accent/50 bg-video-screen text-accent hover:bg-accent/15"
          >
            {copied ? <Check /> : <Share2 />} {copied ? "Link copied" : "Share"}
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={onContinue}
            className="h-auto min-h-10 border border-accent/50 bg-video-screen text-accent hover:bg-accent/15"
          >
            <MapIcon /> Ramadan Journey
          </Button>
        </div>
      )}
    </section>
  );
}
