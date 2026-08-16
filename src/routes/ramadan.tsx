import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import { RamadanHeader } from "@/components/RamadanHeader";
import { JourneyMap } from "@/components/JourneyMap";
import { DayDetail } from "@/components/DayDetail";
import { PostRamadan } from "@/components/PostRamadan";
import { Moon, Star } from "lucide-react";
import {
  DEFAULT_PHASE,
  isValidPhase,
  getCurrentPhase,
  PHASE_LABELS,
  PHASE_DESCRIPTIONS,
  PRAISE_VERSE,
  PRAISE_VERSE_ARABIC,
  dayMessages,
  type Phase,
} from "@/lib/ramadan-data";
import { getCurrentDayNumber, TOTAL_DAYS } from "@/lib/ramadan-calendar";

const searchSchema = z.object({
  phase: z.enum(["during", "post"]).optional(),
  day: z.coerce.number().int().optional(),
  demoDay: z.coerce.number().int().optional(),
});

export const Route = createFileRoute("/ramadan")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "Bu-ka Ramadan QR Experience" },
      { name: "description", content: PHASE_DESCRIPTIONS[DEFAULT_PHASE] },
      { property: "og:title", content: "Bu-ka Ramadan QR Experience" },
      { property: "og:description", content: PHASE_DESCRIPTIONS[DEFAULT_PHASE] },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "twitter:title", content: "Bu-ka Ramadan QR Experience" },
      { name: "twitter:description", content: PHASE_DESCRIPTIONS[DEFAULT_PHASE] },
    ],
  }),
  component: RamadanPage,
});

function RamadanPage() {
  const { phase: searchPhase, day: searchDay, demoDay } = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  const [closed, setClosed] = useState(false);
  const phase: Phase = searchPhase && isValidPhase(searchPhase) ? searchPhase : getCurrentPhase();

  const currentDay =
    demoDay && demoDay >= 1 && demoDay <= TOTAL_DAYS ? demoDay : getCurrentDayNumber();
  const selectedDay =
    searchDay && searchDay >= 1 && searchDay <= currentDay ? searchDay : currentDay;
  const selectedMessage = dayMessages.find((d) => d.day === selectedDay) ?? dayMessages[0];

  function goToDay(day: number) {
    setClosed(false);
    void navigate({ search: (prev) => ({ ...prev, day }), replace: true });
  }

  return (
    <div className="min-h-screen bg-background">
      <RamadanHeader phase={phase} />

      <section className="relative overflow-hidden bg-night">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            backgroundImage:
              "radial-gradient(circle at 18% 20%, oklch(0.86 0.13 88 / 0.35), transparent 45%), radial-gradient(circle at 82% 12%, oklch(0.86 0.13 88 / 0.18), transparent 40%)",
          }}
        />
        <div className="relative mx-auto max-w-4xl px-4 py-16 text-center sm:py-24">
          <span className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-full border border-accent/40 bg-accent/10">
            <Moon className="h-6 w-6 -rotate-12 text-accent" />
          </span>

          <p className="text-[11px] font-medium uppercase tracking-[0.35em] text-accent/80">
            Bu-ka Ramadan
          </p>

          <h1 className="mt-4 text-4xl font-semibold tracking-tight text-gold-gradient sm:text-6xl">
            {PHASE_LABELS[phase]}
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-primary-foreground/70 sm:text-base">
            {PHASE_DESCRIPTIONS[phase]}
          </p>

          <div className="mx-auto mt-10 max-w-2xl rounded-3xl border border-accent/25 bg-card/10 px-6 py-8 backdrop-blur-sm">
            <p
              dir="rtl"
              lang="ar"
              className="text-2xl leading-loose text-accent sm:text-3xl"
              style={{ fontFamily: '"Amiri", "Noto Naskh Arabic", serif' }}
            >
              {PRAISE_VERSE_ARABIC}
            </p>
            <div className="mx-auto my-4 flex items-center justify-center gap-3">
              <span className="h-px w-12 bg-accent/40" />
              <Star className="h-3 w-3 text-accent/70" />
              <span className="h-px w-12 bg-accent/40" />
            </div>
            <p className="text-sm italic leading-relaxed text-primary-foreground/80 sm:text-base">
              {PRAISE_VERSE}
            </p>
          </div>
        </div>

        <div
          aria-hidden="true"
          className="h-px w-full bg-gradient-to-r from-transparent via-accent/50 to-transparent"
        />
      </section>

      <main className="mx-auto -mt-8 max-w-6xl px-4 pb-16 sm:pb-20">
        <div className="rounded-3xl border border-border bg-card p-5 shadow-elegant sm:p-8">
          {phase === "during" && (
            <>
              <JourneyMap
                selectedDay={selectedDay}
                currentDay={currentDay}
                onSelectDay={goToDay}
              />
              {!closed && selectedMessage && (
                <div className="mt-8">
                  <DayDetail
                    day={selectedMessage}
                    onClose={() => setClosed(true)}
                    onPrev={() => goToDay(selectedDay - 1)}
                    onNext={() => goToDay(selectedDay + 1)}
                    canPrev={selectedDay > 1}
                    canNext={selectedDay < currentDay}
                  />
                </div>
              )}
            </>
          )}
          {phase === "post" && <PostRamadan />}
        </div>
      </main>
    </div>
  );
}
