import { useEffect, useRef, useState } from "react";
import { AlertTriangle, Loader2, Play, RotateCcw, Share2, Map as MapIcon, Check, Link2, Volume2 } from "lucide-react";
import { track } from "@/lib/analytics";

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
  /**
   * Start the clip as soon as the page loads. Browsers only allow autoplay
   * when muted, so the clip begins muted with a "Tap for sound" control.
   */
  autoPlay?: boolean;
}

const completionKey = (day: number) => `buka-clip-watched-day-${day}`;

/**
 * Keyed wrapper: any change of day or video remounts the player, so status,
 * completion, copied state, the YT instance and its host element all reset.
 */
export function YouTubePlayer(props: YouTubePlayerProps) {
  return <YouTubePlayerInner key={`${props.day}:${props.videoId}`} {...props} />;
}

function YouTubePlayerInner({
  videoId,
  day,
  onContinue,
  continueLabel = "Continue to the Ramadan Journey",
  autoPlay = false,
}: YouTubePlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const mountedRef = useRef(true);
  const [status, setStatus] = useState<PlayerStatus>("idle");
  const [completed, setCompleted] = useState(false);
  const [copied, setCopied] = useState(false);
  const [muted, setMuted] = useState(autoPlay);

  // Per-browser/per-day completion marker: prevents surprise autoplay on
  // refresh but never blocks an explicit replay.
  useEffect(() => {
    try {
      setCompleted(window.localStorage.getItem(completionKey(day)) === "1");
    } catch {
      /* storage unavailable */
    }
  }, [day]);

  // Auto-start on mount when requested (public meeting demo). Browsers only
  // allow autoplay while muted; if playback is still blocked, the normal
  // tap-to-play overlay remains.
  useEffect(() => {
    if (autoPlay) void mountPlayer();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

  async function mountPlayer() {
    if (playerRef.current) {
      playerRef.current.seekTo(0, true);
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
          mute: autoPlay ? 1 : 0,
          origin: window.location.origin,
        },
        events: {
          onReady: () => setStatus((s) => (s === "loading" ? "ready" : s)),
          onStateChange: (e) => {
            if (e.data === 1) setStatus("playing");
            else if (e.data === 0) {
              setStatus("ended");
              setCompleted(true);
              try {
                window.localStorage.setItem(completionKey(day), "1");
              } catch {
                /* storage unavailable */
              }
              track("video_complete", { dayNumber: day, key: `clip-${day}` });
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
        },
      });
    } catch {
      playerRef.current = null;
      setStatus("error");
    }
  }

  function handlePlay() {
    track("video_play", { dayNumber: day, key: `clip-${day}` });
    void mountPlayer();
  }

  function handlePlayAgain() {
    track("video_replay", { dayNumber: day, key: `clip-${day}` });
    setStatus("playing");
    void mountPlayer();
  }

  function handleUnmute() {
    track("video_unmute", { dayNumber: day, key: `clip-${day}` });
    try {
      playerRef.current?.unMute();
    } catch {
      /* ignore */
    }
    setMuted(false);
  }

  async function handleShare() {
    track("share", { dayNumber: day, key: `clip-${day}` });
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

  const showActions = status === "ended";

  return (
    <section aria-label={`Day ${day} video clip`} className="flex w-full flex-col items-center gap-5">
      <div className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-night-border bg-black/60">
        <div className="relative w-full" style={{ aspectRatio: "16 / 9" }}>
          <div ref={containerRef} className="absolute inset-0 h-full w-full" />

          {(status === "idle" || status === "loading" || status === "error") && (
            <button
              type="button"
              onClick={handlePlay}
              disabled={status === "loading"}
              aria-label={
                status === "error"
                  ? `Retry the Day ${day} clip`
                  : completed
                    ? `Replay the Day ${day} clip`
                    : `Play the Day ${day} clip`
              }
              className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-night-deep/70 text-accent transition hover:bg-night-deep/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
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
                    {completed ? "Play again" : "Tap to play today's clip"}
                  </span>
                </>
              )}
            </button>
          )}

          {muted && (status === "playing" || status === "ready") && (
            <button
              type="button"
              onClick={handleUnmute}
              aria-label={`Tap for sound on the Day ${day} clip`}
              className="absolute bottom-3 left-3 inline-flex items-center gap-2 rounded-full border border-accent/60 bg-night-deep/80 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-accent transition hover:bg-night-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <Volume2 className="h-4 w-4" />
              Tap for sound
            </button>
          )}
        </div>
      </div>

      {showActions && (
        <div className="flex flex-col items-center gap-4" role="group" aria-label="Clip finished — choose what to do next">
          <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-gold-etched">
            Clip finished
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handlePlayAgain}
              className="inline-flex items-center gap-2 rounded-full border border-accent/50 bg-white/[0.05] px-5 py-2.5 text-sm font-medium text-accent transition hover:border-accent hover:bg-accent/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <RotateCcw className="h-4 w-4" />
              Play Again
            </button>
            <button
              type="button"
              onClick={onContinue}
              className="inline-flex items-center gap-2 rounded-full border border-accent/50 bg-white/[0.05] px-5 py-2.5 text-sm font-medium text-accent transition hover:border-accent hover:bg-accent/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <MapIcon className="h-4 w-4" />
              {continueLabel}
            </button>
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-2 rounded-full border border-accent/50 bg-white/[0.05] px-5 py-2.5 text-sm font-medium text-accent transition hover:border-accent hover:bg-accent/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              {copied ? <Check className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
              {copied ? "Link copied" : "Share"}
            </button>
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
