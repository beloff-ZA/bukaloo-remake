import { useEffect, useRef, useState } from "react";
import { AudioPlayer } from "@/components/AudioPlayer";
import { Share2, X } from "lucide-react";
import type { DayMessage } from "@/lib/ramadan-data";

interface DayDetailProps {
  day: DayMessage;
  onClose: () => void;
}

export function DayDetail({ day, onClose }: DayDetailProps) {
  const shareText = `Day ${day.day} – ${day.title}\n\n${day.message}\n\n${day.quranMessage}\n\nShared from Bu-ka Ramadan Journey`;
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
  const recitation = `${day.title}. ${day.message}\n\nToday's reading from the Quran: ${day.quranMessage}`;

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

      <div className="mb-4 flex items-center gap-3">
        <span className="rounded-full bg-primary px-3 py-1 text-xs font-medium text-primary-foreground">
          Day {day.day}
        </span>
        {day.hasVoiceClip && (
          <span className="rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground">
            Imam voice recitation
          </span>
        )}
      </div>

      <h3 className="mb-3 text-xl font-semibold text-foreground sm:text-2xl">{day.title}</h3>

      <p className="mb-6 leading-relaxed text-foreground/80">{day.message}</p>

      <div className="mb-6">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Today&apos;s reading
        </p>
        <blockquote className="border-l-4 border-primary pl-4 italic text-foreground/90">
          {day.quranMessage}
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
      </div>
    </section>
  );
}
