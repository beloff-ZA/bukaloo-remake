import { useEffect, useRef, useState } from "react";
import { AlertTriangle, Loader2, Play, RotateCcw, Share2, Map as MapIcon, Check, Link2 } from "lucide-react";
import { youTubeEmbedUrl } from "@/lib/youtube";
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
  destroy: () => void;
}

let apiPromise: Promise<void> | null = null;

function loadYouTubeApi(): Promise<void> {
  if (apiPromise) return apiPromise;
  apiPromise = new Promise((resolve) => {
    if (window.YT?.Player) return resolve();
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prev?.();
      resolve();
    };
    const tag = document.createElement("script");
    tag.src = "https://www.youtube.com/iframe_api";
    document.head.appendChild(tag);
  });
  return apiPromise;
}

type PlayerStatus = "idle" | "loading" | "ready" | "playing" | "ended" | "error";

interface YouTubePlayerProps {
  videoId: string;
  day: number;
  title: string;
  /** Called when the visitor chooses to return to the journey for this day. */
  onContinue: () => void;
}

const completionKey = (day: number) => `buka-clip-watched-day-${day}`;

export function YouTubePlayer({ videoId, day, title, onContinue }: YouTubePlayerProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const [status, setStatus] = useState<PlayerStatus>("idle");
  const [completed, setCompleted] = useState(false);
  const [copied, setCopied] = useState(false);

  // Per-browser/per-day completion marker: prevents surprise autoplay on
  // refresh but never blocks an explicit replay.
  useEffect(() => {
    try {
      setCompleted(window.localStorage.getItem(completionKey(day)) === "1");
    } catch {
      /* storage unavailable */
    }
  }, [day]);

  useEffect(() => {
    return () => {
      playerRef.current?.destroy();
      playerRef.current = null;
    };
  }, [videoId]);

  async function mountPlayer(autoplay: boolean) {
    if (playerRef.current) {
      playerRef.current.seekTo(0, true);
      playerRef.current.playVideo();
      return;
    }
    setStatus("loading");
    try {
      await loadYouTubeApi();
    } catch {
      setStatus("error");
      return;
    }
    const host = hostRef.current;
    if (!host || !window.YT?.Player) {
      setStatus("error");
      return;
    }
    playerRef.current = new window.YT.Player(host, {
      videoId,
      playerVars: {
        rel: 0,
        modestbranding: 1,
        playsinline: 1,
        autoplay: autoplay ? 1 : 0,
        loop: 0,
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
        onError: () => setStatus("error"),
      },
    });
  }

  function handlePlay() {
    track("video_play", { dayNumber: day, key: `clip-${day}` });
    void mountPlayer(true);
  }

  function handlePlayAgain() {
    track("video_replay", { dayNumber: day, key: `clip-${day}` });
    void mountPlayer(true);
  }

  async function handleShare() {
    track("share", { dayNumber: day, key: `clip-${day}` });
    const url = `${window.location.origin}/ramadan?day=${day}`;
    const text = `Bu-Ka Ramadan — Day ${day}: ${title}`;
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({ title: text, text, url });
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
          {/* The IFrame API replaces this host div with the player iframe. */}
          <div ref={hostRef} className="absolute inset-0 h-full w-full" />

          {(status === "idle" || status === "loading" || status === "error") && (
            <button
              type="button"
              onClick={handlePlay}
              disabled={status === "loading"}
              aria-label={completed ? `Replay the Day ${day} clip` : `Play the Day ${day} clip`}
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
                  <span className="flex h-16 w-16 items-center justify-center rounded-full border border-accent/60 bg-accent/10 transition group-hover:scale-105">
                    <Play className="h-7 w-7 translate-x-0.5" />
                  </span>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.3em] text-accent/85">
                    {completed ? "Play again" : "Tap to play today's clip"}
                  </span>
                </>
              )}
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
              Continue to the Ramadan Journey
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
