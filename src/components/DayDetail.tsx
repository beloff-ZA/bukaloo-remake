import { useEffect, useState } from "react";
import { AudioPlayer } from "@/components/AudioPlayer";
import { MoonPhase } from "@/components/MoonPhase";
import { YouTubePlayer } from "@/components/YouTubePlayer";
import { ChevronLeft, ChevronRight, Download, Loader2, Share2, Star, X, Video } from "lucide-react";
import type { DayMessage } from "@/lib/ramadan-data";
import { canShareFiles, downloadBlob, renderShareCard } from "@/lib/share-image";
import { parseYouTubeId } from "@/lib/youtube";
import { track } from "@/lib/analytics";
import { getJourneyStage } from "@/lib/journey-stages";
import day1Hero from "@/assets/day1-hero.png.asset.json";

interface DayDetailProps {
  day: DayMessage;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  canPrev?: boolean;
  canNext?: boolean;
  /** QR entry: attempt the voice-guided sequence immediately. */
  autoStart?: boolean;
  playSignal?: number;
  onAudioBlocked?: () => void;
  /** Raw YouTube URL for this day's clip, from the admin-managed schedule. */
  youtubeUrl?: string | null;
  /** Scroll the journey map back into view (Continue to the Ramadan Journey). */
  onContinueToJourney?: () => void;
  /** Auto-start the day's clip on page load (public meeting demo only). */
  videoAutoPlay?: boolean;
}

function Ornament() {
  return (
    <div aria-hidden="true" className="flex items-center justify-center gap-3 py-1">
      <span className="h-px w-16 bg-gradient-to-r from-transparent to-accent/60" />
      <Star className="h-3 w-3 text-accent" />
      <span className="h-px w-16 bg-gradient-to-l from-transparent to-accent/60" />
    </div>
  );
}

export function DayDetail({
  day,
  onClose,
  onPrev,
  onNext,
  canPrev = false,
  canNext = false,
  autoStart = false,
  playSignal = 0,
  onAudioBlocked,
  youtubeUrl = null,
  onContinueToJourney,
  videoAutoPlay = false,
}: DayDetailProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    track("content_view", { dayNumber: day.day });
  }, [day.day]);

  const stage = getJourneyStage(day.day);
  const videoId = parseYouTubeId(youtubeUrl);
  // Share sends only the day's direct YouTube link — never the long
  // English/Arabic text payload. No clip link means no Share action.
  const clipShareUrl = videoId ? `https://youtu.be/${videoId}` : null;

  async function handleShareClip() {
    if (!clipShareUrl) return;
    setError(null);
    track("share", { dayNumber: day.day, key: `clip-${day.day}` });
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({ url: clipShareUrl });
        return;
      } catch (err) {
        if ((err as Error)?.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(clipShareUrl);
    } catch {
      window.prompt("Copy this link to share:", clipShareUrl);
    }
  }
  const stageName = stage?.title ?? day.title;

  // The voice reads only the visible day text: day number, stage title,
  // subtitle, caption and the Name of Allah. No openings, readings or duas.
  const audioSegments: { lang: "ar" | "en"; text: string }[] = [
    { lang: "en", text: `Day ${day.day}.` },
    { lang: "en", text: stageName },
    ...(stage?.subtitle ? [{ lang: "en" as const, text: stage.subtitle }] : []),
    ...(stage?.caption ? [{ lang: "en" as const, text: stage.caption }] : []),
    ...(stage?.nameOfAllah
      ? [{ lang: "en" as const, text: `Today's Name of Allah: ${stage.nameOfAllah}.` }]
      : []),
  ];

  const recitation = audioSegments.map((s) => s.text).join("\n\n");

  async function handleShareImage(forceDownload = false) {
    setError(null);
    track(forceDownload ? "download" : "share", {
      dayNumber: day.day,
      key: `image-${day.day}`,
    });
    setBusy(true);
    try {
      const blob = await renderShareCard(day);
      const file = new File([blob], `bu-ka-ramadan-day-${day.day}.png`, { type: "image/png" });
      if (!forceDownload && canShareFiles([file])) {
        await navigator.share({
          files: [file],
          title: `Bu-ka Ramadan – Day ${day.day}`,
          text: `Day ${day.day} – ${day.title}`,
        });
      } else {
        downloadBlob(blob, file.name);
      }
    } catch (err) {
      if ((err as Error)?.name !== "AbortError") {
        setError("Could not create the share image. Please try again.");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="panel-night overflow-hidden rounded-[28px]">
      {/* Hero */}
      <header className="relative isolate min-h-[420px] sm:min-h-[520px]">
        <img
          src={day1Hero.url}
          alt="A slender crescent moon over moonlit desert dunes with a distant minaret at the horizon"
          width={1536}
          height={1024}
          className="absolute inset-0 -z-10 h-full w-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-b from-[oklch(0.19_0.08_308_/_0.55)] via-[oklch(0.19_0.08_308_/_0.5)] to-[oklch(0.19_0.08_308_/_0.96)]"
        />

        <div className="flex items-start justify-between gap-3 px-5 pt-5 sm:px-8">
          <div className="flex items-center gap-3 text-accent">
            <MoonPhase day={day.day} size={54} />
            <div className="leading-tight">
              <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-accent/80">
                Day {day.day}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onPrev}
              disabled={!canPrev}
              aria-label="Previous day"
              className="rounded-full border border-accent/40 p-2 text-accent transition hover:bg-accent/20 disabled:opacity-30"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onNext}
              disabled={!canNext}
              aria-label="Next day"
              title={canNext ? "Next day" : "Tomorrow's night has not yet risen"}
              className="rounded-full border border-accent/40 p-2 text-accent transition hover:bg-accent/20 disabled:opacity-30"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close day detail"
              className="rounded-full border border-accent/40 p-2 text-accent transition hover:bg-accent/20"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="px-5 pb-12 pt-24 text-center sm:px-8 sm:pb-16 sm:pt-40">
          <h3 className="font-display text-4xl font-semibold tracking-tight text-gold-engraved sm:text-6xl">
            {stage?.title ?? day.title}
          </h3>
          {stage?.subtitle && (
            <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.34em] text-gold-etched">
              {stage.subtitle}
            </p>
          )}
          <Ornament />
          {stage?.caption && (
            <p className="mx-auto mt-5 max-w-xl font-display text-base italic leading-relaxed text-night-fg/85 sm:text-lg">
              {stage.caption}
            </p>
          )}
          {stage?.nameOfAllah && (
            <div className="mt-7">
              <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-accent/70">
                Today's Name of Allah
              </p>
              <p className="mt-2 font-display text-lg text-gold-engraved sm:text-xl">
                {stage.nameOfAllah}
              </p>
            </div>
          )}
        </div>
      </header>

      <div className="space-y-10 px-5 py-10 sm:px-10 sm:py-14">
        {/* Actions */}
        <section className="flex flex-col items-center gap-6">
          {day.hasVoiceClip ? (
            <AudioPlayer
              text={recitation}
              title=""
              caption=""
              autoStart={autoStart}
              playSignal={playSignal}
              {...(onAudioBlocked ? { onBlocked: onAudioBlocked } : {})}
              onPlay={() => track("audio_play", { dayNumber: day.day })}
            />
          ) : (
            <div className="rounded-2xl border border-night-border bg-white/[0.04] px-4 py-4 text-center">
              <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-gold-etched">
                Voice guidance
              </p>
              <p className="mt-2 text-sm leading-relaxed text-night-muted">
                The approved recording for this night is not available yet. Please read today&rsquo;s
                reflection, reading and Closing dua above.
              </p>
            </div>
          )}
          <div className="flex items-center justify-center gap-3">
            {clipShareUrl ? (
              <button
                type="button"
                onClick={handleShareClip}
                title="Share today's video link"
                aria-label="Share today's video link"
                className="group inline-flex h-12 w-12 items-center justify-center rounded-full border border-accent/50 bg-white/[0.05] text-accent transition hover:border-accent hover:bg-accent/15 hover:shadow-[0_0_20px_-8px_oklch(0.82_0.13_85_/_0.45)] active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <Share2 className="h-5 w-5 transition group-hover:scale-105" />
              </button>
            ) : (
              <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-night-muted">
                Clip link pending
              </p>
            )}
            <button
              type="button"
              onClick={() => handleShareImage(true)}
              disabled={busy}
              aria-busy={busy}
              title="Download today's reading"
              aria-label="Download today's reading"
              className="group inline-flex h-12 w-12 items-center justify-center rounded-full border border-accent/50 bg-white/[0.05] text-accent transition hover:border-accent hover:bg-accent/15 hover:shadow-[0_0_20px_-8px_oklch(0.82_0.13_85_/_0.45)] active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:opacity-50"
            >
              {busy ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <Download className="h-5 w-5 transition group-hover:scale-105" />
              )}
            </button>
          </div>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
        </section>

        {/* Daily video clip (admin-managed YouTube link per day) */}
        <section aria-label={`Day ${day.day} video`} className="flex flex-col items-center gap-4">
          <div className="flex items-center gap-2 text-gold-etched">
            <Video className="h-4 w-4" aria-hidden="true" />
            <p className="text-[10px] font-semibold uppercase tracking-[0.3em]">
              Today&rsquo;s clip
            </p>
          </div>
          {videoId ? (
            <YouTubePlayer
              videoId={videoId}
              day={day.day}
              title={stage?.title ?? day.title}
              onContinue={() => onContinueToJourney?.()}
              autoPlay={videoAutoPlay}
            />
          ) : (
            <div className="w-full max-w-xl rounded-2xl border border-night-border bg-white/[0.04] px-4 py-6 text-center">
              <p className="text-sm leading-relaxed text-night-muted">
                Clip link pending — today&rsquo;s video will appear here once it is added.
              </p>
            </div>
          )}
        </section>
      </div>
    </article>
  );
}
