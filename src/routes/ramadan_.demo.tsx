import { useEffect, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { RamadanHeader } from "@/components/RamadanHeader";
import { JourneyMap } from "@/components/JourneyMap";
import { DayDetail } from "@/components/DayDetail";
import { dayMessages } from "@/lib/ramadan-data";
import { track } from "@/lib/analytics";

/**
 * Public meeting demo — Day 1 only. Static: it reads no campaign schedule,
 * no admin data and never unlocks Days 2–30. The live /ramadan locks are
 * unaffected.
 */
export const DEMO_DAY = 1;
export const DEMO_DAY1_CLIP_URL = "https://youtube.com/shorts/PQLszZ75Yb0?si=zoEwOrzyOjJTPu5z";

const TITLE = "Bu-ka Ramadan — Meeting demo, Day 1";
const DESC = "A preview of Day 1 of the Bu-ka Ramadan journey, with today's clip.";

export const Route = createFileRoute("/ramadan_/demo")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: RamadanDemoPage,
});

function RamadanDemoPage() {
  const journeyRef = useRef<HTMLDivElement>(null);
  const [closed, setClosed] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const message = dayMessages.find((d) => d.day === DEMO_DAY);

  useEffect(() => {
    track("page_view", { key: "ramadan-demo" });
  }, []);

  return (
    <div className="relative min-h-screen bg-night-deep text-night-fg">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[70vh] starfield opacity-70" />
      <div className="relative">
        <RamadanHeader phase="during" dayNumber={DEMO_DAY} />

        <section className="relative mx-auto max-w-5xl px-5 pb-10 pt-14 sm:pt-20">
          <div className="relative z-10 flex flex-col items-center text-center">
            <p
              data-testid="demo-label"
              className="rounded-full border border-accent/50 bg-accent/10 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.3em] text-accent"
            >
              Meeting demo · Day 1
            </p>
            <h1 className="mt-7 font-display text-[2.6rem] font-semibold leading-[0.95] tracking-tight text-gold-engraved sm:text-7xl">
              My Ramadan Journey
            </h1>
            <p className="mt-6 max-w-xl text-sm leading-relaxed text-night-muted sm:text-base">
              30 Days of Reflection
            </p>
            <hr aria-hidden="true" className="rule-gold my-9 w-full max-w-md" />
          </div>
        </section>

        <main className="mx-auto max-w-5xl px-4 pb-20 sm:px-5 sm:pb-28">
          <div className="space-y-8 sm:space-y-10">
            <div ref={journeyRef} className="panel-night rounded-3xl px-3 py-4 sm:px-6 sm:py-6">
              <JourneyMap
                selectedDay={DEMO_DAY}
                currentDay={DEMO_DAY}
                onSelectDay={() => setClosed(false)}
                onLockedDay={() => setNotice("Only Day 1 is available in this meeting demo")}
              />
            </div>
            <p
              role="status"
              aria-live="polite"
              className={`text-center text-xs text-night-muted transition-opacity ${notice ? "opacity-100" : "opacity-0"}`}
            >
              {notice ?? "\u00a0"}
            </p>
            {!closed && message && (
              <DayDetail
                day={message}
                onClose={() => setClosed(true)}
                canPrev={false}
                canNext={false}
                autoStart={false}
                videoAutoPlay
                youtubeUrl={DEMO_DAY1_CLIP_URL}
                onContinueToJourney={() =>
                  journeyRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
                }
              />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
