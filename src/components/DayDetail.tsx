import { useState } from "react";
import { AudioPlayer } from "@/components/AudioPlayer";
import { MoonPhase } from "@/components/MoonPhase";
import { ChevronLeft, ChevronRight, Download, ImageIcon, Loader2, Share2, Star, X } from "lucide-react";
import type { DayMessage } from "@/lib/ramadan-data";
import { PRAISE_VERSE, PRAISE_VERSE_ARABIC } from "@/lib/ramadan-data";
import { formatDayDate, getMoonPhase } from "@/lib/ramadan-calendar";
import { canShareFiles, downloadBlob, renderShareCard } from "@/lib/share-image";
import kaabaSunset from "@/assets/kaaba-sunset.png.asset.json";
import kaabaClose from "@/assets/kaaba-close.png.asset.json";

const ARABIC_FONT = '"Amiri", "Noto Naskh Arabic", serif';

interface DayDetailProps {
  day: DayMessage;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  canPrev?: boolean;
  canNext?: boolean;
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
}: DayDetailProps) {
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
    <article className="overflow-hidden rounded-3xl border border-accent/30 bg-card shadow-elegant">
      {/* Hero */}
      <header className="relative isolate">
        <img
          src={kaabaSunset.url}
          alt="Pilgrims gathered around the Kaaba at sunset in Masjid al-Haram"
          loading="lazy"
          className="absolute inset-0 -z-10 h-full w-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-b from-primary/70 via-primary/60 to-primary/90"
        />

        <div className="flex items-start justify-between gap-3 px-5 pt-5 sm:px-8">
          <div className="flex items-center gap-3 text-accent">
            <MoonPhase day={day.day} size={54} />
            <div className="leading-tight">
              <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-accent/80">
                Day {day.day}
              </p>
              <p className="text-xs text-primary-foreground/70">
                {moon.name} · {formatDayDate(day.day)}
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

        <div className="px-5 pb-10 pt-8 text-center sm:px-8 sm:pb-14">
          <h3 className="font-display text-3xl font-semibold tracking-tight text-gold-engraved sm:text-5xl">
            {day.title}
          </h3>
          <p
            dir="rtl"
            lang="ar"
            className="mt-5 text-xl leading-loose text-gold-engraved sm:text-2xl"
            style={{ fontFamily: ARABIC_FONT }}
          >
            {PRAISE_VERSE_ARABIC}
          </p>
          <Ornament />
          <p className="mx-auto max-w-xl text-sm italic leading-relaxed text-primary-foreground/85">
            {PRAISE_VERSE}
          </p>
          {day.hasVoiceClip && (
            <span className="mt-5 inline-block rounded-full border border-accent/50 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-etched">
              Imam voice recitation
            </span>
          )}
        </div>
      </header>

      <div className="space-y-8 px-5 py-8 sm:px-8 sm:py-10">
        {/* Reflection */}
        <section className="mx-auto max-w-2xl text-center">
          <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-accent-foreground/60">
            Today&apos;s reflection
          </p>
          <p className="mt-3 text-lg leading-relaxed text-foreground/90 sm:text-xl">{day.message}</p>
        </section>

        {/* Reading */}
        <section className="space-y-4">
          <div className="text-center">
            <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-accent-foreground/60">
              Today&apos;s reading
            </p>
            <hr aria-hidden="true" className="rule-gold mx-auto mt-2 w-40" />
          </div>

          <div className="surface-inlay rounded-2xl border border-accent/40 bg-accent/10 p-5 text-center sm:p-7">
            <p
              dir="rtl"
              lang="ar"
              className="text-2xl leading-loose text-foreground sm:text-3xl"
              style={{ fontFamily: ARABIC_FONT }}
            >
              {day.quranArabic}
            </p>
            <Ornament />
            <p className="text-sm italic leading-relaxed text-foreground/80 sm:text-base">
              {day.quranMessage}
            </p>
          </div>

          {extraVerses.length > 0 && (
            <div className="grid gap-4 sm:grid-cols-2">
              {extraVerses.map((verse) => (
                <div
                  key={verse.english}
                  className="surface-inlay rounded-2xl border border-accent/25 bg-secondary/40 p-5 text-center"
                >
                  <p
                    dir="rtl"
                    lang="ar"
                    className="text-xl leading-loose text-foreground"
                    style={{ fontFamily: ARABIC_FONT }}
                  >
                    {verse.arabic}
                  </p>
                  <Ornament />
                  <p className="text-sm italic leading-relaxed text-foreground/75">{verse.english}</p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Contemplation image */}
        <figure className="overflow-hidden rounded-2xl border border-border">
          <img
            src={kaabaClose.url}
            alt="Worshippers circling the Kaaba draped in the gold-embroidered kiswah"
            loading="lazy"
            className="h-56 w-full object-cover sm:h-80"
          />
          <figcaption className="bg-secondary/60 px-4 py-3 text-center text-xs italic text-foreground/70">
            One direction, one intention — hearts turned together in this month of mercy.
          </figcaption>
        </figure>

        {/* Actions */}
        <section className="rounded-2xl border border-border bg-secondary/30 p-5">
          <AudioPlayer
            text={recitation}
            title={`Day ${day.day}: ${day.title}`}
            caption="Tap play to hear the reflection and today's reading"
          />
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-whatsapp px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm transition hover:bg-whatsapp-hover focus:outline-none focus:ring-2 focus:ring-whatsapp focus:ring-offset-2"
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
              className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-medium text-foreground transition hover:bg-accent/30 disabled:opacity-60"
            >
              <Download className="h-4 w-4" />
              Download image
            </button>
          </div>
          {error && <p className="mt-3 text-sm text-destructive">{error}</p>}
        </section>
      </div>
    </article>
  );
}
