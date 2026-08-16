import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import { RamadanHeader } from "@/components/RamadanHeader";
import { JourneyMap } from "@/components/JourneyMap";
import { DayDetail } from "@/components/DayDetail";
import { PostRamadan } from "@/components/PostRamadan";
import { Moon } from "lucide-react";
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
import { track } from "@/lib/analytics";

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

  useEffect(() => {
    track("page_view", { key: "ramadan" });
  }, []);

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
    <div className="relative min-h-screen bg-night-deep text-night-fg">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[70vh] starfield opacity-70" />

      <div className="relative">
        <RamadanHeader phase={phase} />

        <section className="relative mx-auto max-w-5xl px-5 pb-10 pt-14 sm:pt-20">
          <div className="flex flex-col items-center text-center">
            <span className="flex items-center gap-2 rounded-full border border-night-border px-4 py-1.5 text-[10px] font-medium uppercase tracking-[0.42em] text-gold-etched">
              <Moon className="h-3.5 w-3.5 -rotate-12 text-accent" />
              Bu-ka Ramadan
            </span>

            <h1 className="mt-7 font-display text-[2.6rem] font-semibold leading-[0.95] tracking-tight text-gold-engraved sm:text-7xl">
              {PHASE_LABELS[phase]}
            </h1>

            <p className="mt-6 max-w-xl text-sm leading-relaxed text-night-muted sm:text-base">
              {PHASE_DESCRIPTIONS[phase]}
            </p>

            <hr aria-hidden="true" className="rule-gold my-9 w-full max-w-md" />

            <p
              dir="rtl"
              lang="ar"
              className="text-2xl leading-loose text-gold-engraved sm:text-4xl"
              style={{ fontFamily: '"Amiri", "Noto Naskh Arabic", serif' }}
            >
              {PRAISE_VERSE_ARABIC}
            </p>
            <p className="mt-4 max-w-lg text-sm italic leading-relaxed text-night-muted sm:text-base">
              {PRAISE_VERSE}
            </p>
          </div>
        </section>

        <main className="mx-auto max-w-5xl px-4 pb-20 sm:px-5 sm:pb-28">
          {phase === "during" && (
            <div className="space-y-8 sm:space-y-10">
              <div className="panel-night rounded-3xl px-3 py-4 sm:px-6 sm:py-6">
                <JourneyMap
                  selectedDay={selectedDay}
                  currentDay={currentDay}
                  onSelectDay={goToDay}
                />
              </div>
              {!closed && selectedMessage && (
                <DayDetail
                  day={selectedMessage}
                  onClose={() => setClosed(true)}
                  onPrev={() => goToDay(selectedDay - 1)}
                  onNext={() => goToDay(selectedDay + 1)}
                  canPrev={selectedDay > 1}
                  canNext={selectedDay < currentDay}
                />
              )}
            </div>
          )}
          {phase === "post" && (
            <div className="panel-night rounded-3xl p-6 sm:p-10">
              <PostRamadan />
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
