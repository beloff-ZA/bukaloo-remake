import { useState } from "react";
import { AudioPlayer } from "@/components/AudioPlayer";
import { MoonPhase } from "@/components/MoonPhase";
import { ChevronLeft, ChevronRight, Download, ImageIcon, Loader2, Share2, X } from "lucide-react";
import type { DayMessage } from "@/lib/ramadan-data";
import { PRAISE_VERSE, PRAISE_VERSE_ARABIC } from "@/lib/ramadan-data";
import { formatDayDate, getMoonPhase } from "@/lib/ramadan-calendar";
import { canShareFiles, downloadBlob, renderShareCard } from "@/lib/share-image";
import kaabaImage from "@/assets/kaaba.jpg";

interface DayDetailProps {
  day: DayMessage;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  canPrev?: boolean;
  canNext?: boolean;
}

export function DayDetail({ day, onClose, onPrev, onNext, canPrev = false, canNext = false }: DayDetailProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const moon = getMoonPhase(day.day);
  const extraVerses = day.extraVerses ?? [];
  const shareText = `Day ${day.day} – ${day.title}\n\n${day.message}\n\n${day.quranArabic}\n\n${day.quranMessage}${extraVerses
    .map((v) => `\n\n${v.arabic}\n\n${v.english}`)
    .join("")}\n\n${PRAISE_VERSE}\n\nShared from Bu-ka Ramadan Journey`;
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
  const recitation = `${day.title}. ${day.message}\n\nToday's reading from the Quran: ${day.quranMessage}${extraVerses
    .map((v) => ` ${v.english}`)
    .join("")}\n\n${PRAISE_VERSE}`;

  async function handleShareImage(forceDownload = false) {
    setError(null);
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
    <section className="relative rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
      <button
        type="button"
        onClick={onClose}
        aria-label="Close day detail"
        className="absolute right-3 top-3 rounded-full p-2 text-muted-foreground transition hover:bg-accent/50 hover:text-foreground"
      >
        <X className="h-4 w-4" />
      </button>

      <div className="mb-5 flex flex-wrap items-center gap-4 border-b border-border/60 pb-5">
        <span className="text-accent">
          <MoonPhase day={day.day} size={62} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-primary px-3 py-1 text-xs font-medium text-primary-foreground">
              Day {day.day}
            </span>
            {day.hasVoiceClip && (
              <span className="rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground">
                Imam voice recitation
              </span>
            )}
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            {moon.name} · {formatDayDate(day.day)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onPrev}
            disabled={!canPrev}
            aria-label="Previous day"
            className="rounded-full border border-border p-2 text-foreground transition hover:bg-accent/40 disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onNext}
            disabled={!canNext}
            aria-label="Next day"
            title={canNext ? "Next day" : "Tomorrow's night has not yet risen"}
            className="rounded-full border border-border p-2 text-foreground transition hover:bg-accent/40 disabled:opacity-40"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <h3 className="mb-3 text-xl font-semibold text-foreground sm:text-2xl">{day.title}</h3>

      <p className="mb-6 leading-relaxed text-foreground/80">{day.message}</p>

      <figure className="mb-6 overflow-hidden rounded-2xl border border-border">
        <img
          src={kaabaImage}
          alt="The Kaaba in Mecca beneath a crescent moon"
          loading="lazy"
          width={1280}
          height={720}
          className="h-auto w-full object-cover"
        />
        <figcaption className="space-y-1 bg-accent/30 px-4 py-3 text-center">
          <span
            dir="rtl"
            lang="ar"
            className="block text-lg text-foreground"
            style={{ fontFamily: '"Amiri", "Noto Naskh Arabic", serif' }}
          >
            {PRAISE_VERSE_ARABIC}
          </span>
          <span className="block text-sm italic text-foreground/80">{PRAISE_VERSE}</span>
        </figcaption>
      </figure>

      <div className="mb-6">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Today&apos;s reading
        </p>
        <blockquote className="space-y-3 border-l-4 border-primary pl-4">
          <p
            dir="rtl"
            lang="ar"
            className="text-right text-xl leading-loose text-foreground sm:text-2xl"
            style={{ fontFamily: '"Amiri", "Noto Naskh Arabic", serif' }}
          >
            {day.quranArabic}
          </p>
          <p className="italic text-foreground/90">{day.quranMessage}</p>
          {extraVerses.map((verse) => (
            <div key={verse.english} className="space-y-2 border-t border-border/60 pt-3">
              <p
                dir="rtl"
                lang="ar"
                className="text-right text-xl leading-loose text-foreground sm:text-2xl"
                style={{ fontFamily: '"Amiri", "Noto Naskh Arabic", serif' }}
              >
                {verse.arabic}
              </p>
              <p className="italic text-foreground/90">{verse.english}</p>
            </div>
          ))}
        </blockquote>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <AudioPlayer
          text={recitation}
          title={`Day ${day.day}: ${day.title}`}
          caption="Tap play to hear the reflection and today's reading"
        />
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full bg-whatsapp px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-whatsapp-hover focus:outline-none focus:ring-2 focus:ring-whatsapp focus:ring-offset-2"
        >
          <Share2 className="h-4 w-4" />
          Share on WhatsApp
        </a>
        <button
          type="button"
          onClick={() => handleShareImage(false)}
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:opacity-60"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImageIcon className="h-4 w-4" />}
          Share image to status
        </button>
        <button
          type="button"
          onClick={() => handleShareImage(true)}
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-medium text-foreground transition hover:bg-accent/50 disabled:opacity-60"
        >
          <Download className="h-4 w-4" />
          Download image
        </button>
      </div>
      {error && <p className="mt-3 text-sm text-destructive">{error}</p>}
    </section>
  );
}
