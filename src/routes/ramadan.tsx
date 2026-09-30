import { useEffect, useRef, useState } from "react";
import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import { RamadanHeader } from "@/components/RamadanHeader";
import { JourneyMap } from "@/components/JourneyMap";
import { DayDetail } from "@/components/DayDetail";
import { PostRamadan } from "@/components/PostRamadan";
import { Headphones } from "lucide-react";
import { dayMessages } from "@/lib/ramadan-data";
import { getSchedule } from "@/lib/public.functions";
import { currentUnlockedDay } from "@/lib/schedule";
import { track } from "@/lib/analytics";
import capeHorizon from "@/assets/cape-horizon.webp";

const searchSchema = z.object({
  day: z.coerce.number().int().optional(),
  qr: z.string().max(64).optional(),
  source: z.string().max(16).optional(),
  /** Admin demo preview: view any of the 30 days without changing live unlocks. */
  demo: z.coerce.number().optional(),
});

const HEADLINES: Record<string, string> = {
  pre: "My Ramadan Journey",
  during: "My Ramadan Journey",
  post: "Post-Ramadan",
};

const DESCRIPTIONS: Record<string, string> = {
  pre: "30 Days of Reflection",
  during: "30 Days of Reflection",
  post: "Thank you for walking the thirty nights with Bu-Ka.",
};

export const Route = createFileRoute("/ramadan")({
  validateSearch: searchSchema,
  // The Day 1 meeting-demo link is public: send it to the static Day 1-only
  // demo page. Other demo days stay staff-gated below.
  beforeLoad: ({ search }) => {
    if (search.demo === 1 && search.day === 1) throw redirect({ to: "/ramadan/demo" });
  },
  loaderDeps: ({ search }) => ({ qr: search.qr }),
  loader: async ({ deps }) => {
    const schedule = await getSchedule({ data: { qr: deps.qr } });
    // Before the confirmed start the path is viewable but every day stays locked;
    // the server-resolved schedule is the only thing that unlocks content.
    return schedule;
  },
  head: () => ({
    meta: [
      { title: "Bu-ka Ramadan QR Experience" },
      { name: "description", content: "The Bu-ka Ramadan journey — 30 nights of reflection, verses and voice-guided prayer." },
      { property: "og:title", content: "Bu-ka Ramadan QR Experience" },
      { property: "og:description", content: "The Bu-ka Ramadan journey — 30 nights of reflection, verses and voice-guided prayer." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "twitter:title", content: "Bu-ka Ramadan QR Experience" },
      { name: "twitter:description", content: "The Bu-ka Ramadan journey — 30 nights of reflection, verses and voice-guided prayer." },
      { property: "og:url", content: "https://bu-ka.co.za/ramadan?day=1" },
    ],
    links: [{ rel: "canonical", href: "https://bu-ka.co.za/ramadan" }],
  }),
  component: RamadanPage,
});

function RamadanPage() {
  const schedule = Route.useLoaderData();
  const { day: searchDay, demo } = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  const journeyRef = useRef<HTMLDivElement>(null);
  const [closed, setClosed] = useState(false);
  const [lockedNotice, setLockedNotice] = useState<string | null>(null);
  const [autoStart, setAutoStart] = useState(false);
  const [showTapPrompt, setShowTapPrompt] = useState(false);
  const [playSignal, setPlaySignal] = useState(0);

  useEffect(() => {
    track("page_view", { key: "ramadan" });
  }, []);

  // Admin demo preview (?demo=1) lets signed-in active staff view any of the
  // 30 days. Public visitors adding ?demo=1 get the normal unlock rules.
  const [isStaff, setIsStaff] = useState(false);
  useEffect(() => {
    if (demo !== 1) return;
    let cancelled = false;
    (async () => {
      const { supabase } = await import("@/integrations/supabase/client");
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) return;
      const { data } = await supabase.rpc("is_active_staff", { _user_id: u.user.id });
      if (!cancelled) setIsStaff(data === true);
    })();
    return () => {
      cancelled = true;
    };
  }, [demo]);
  const demoMode = demo === 1 && isStaff;
  const phase = demoMode ? "during" : schedule.phase;
  // Shared with the QR redirect so both resolve the same "latest night".
  const liveDay = currentUnlockedDay(schedule);
  const currentDay = demoMode ? 30 : liveDay;
  const selectedDay =
    searchDay && searchDay >= 1 && searchDay <= currentDay ? searchDay : currentDay;
  const selectedMessage =
    currentDay >= 1 ? dayMessages.find((d) => d.day === selectedDay) : undefined;
  const clipUrls = (schedule as { clipUrls?: Record<number, string> }).clipUrls ?? {};

  // Attempt to start the voice-guided sequence automatically whenever a
  // visitor lands on the page. Browsers may block audible autoplay; if so,
  // a one-time tap-anywhere prompt lets them start playback without hunting
  // for the play button.
  const autoStartResolved = useRef(false);
  useEffect(() => {
    if (autoStartResolved.current) return;
    if (!selectedMessage || !selectedMessage.hasVoiceClip) return;
    autoStartResolved.current = true;
    setAutoStart(true);
  }, [selectedMessage]);


  function goToDay(day: number) {
    setClosed(false);
    void navigate({ search: (prev) => ({ ...prev, day }), replace: true });
  }

  function handleLockedDay() {
    setLockedNotice("This day will unlock during Ramadan");
  }

  // Browsers block audible autoplay until the visitor interacts. After a QR
  // entry is blocked, start the voice on the very first tap anywhere on the
  // page so the reading begins without hunting for the play button.
  useEffect(() => {
    if (!showTapPrompt) return;
    const start = () => {
      setShowTapPrompt(false);
      setPlaySignal((v) => v + 1);
    };
    const opts = { once: true, capture: true } as const;
    window.addEventListener("pointerdown", start, opts);
    window.addEventListener("keydown", start, opts);
    window.addEventListener("touchstart", start, opts);
    return () => {
      window.removeEventListener("pointerdown", start, true);
      window.removeEventListener("keydown", start, true);
      window.removeEventListener("touchstart", start, true);
    };
  }, [showTapPrompt]);

  return (
    <div className="relative min-h-screen bg-night-deep text-night-fg">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[70vh] starfield opacity-70" />

      <div className="relative">
        <RamadanHeader phase={phase} dayNumber={currentDay || schedule.dayNumber} />

        <section className="relative mx-auto max-w-5xl px-5 pb-10 pt-14 sm:pt-20">
          {/* Decorative Cape sunset / Bo-Kaap horizon, kept soft and behind the copy. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[120px] select-none opacity-70 sm:h-[180px]"
            style={{
              backgroundImage:
                "linear-gradient(to top, oklch(0.86 0.13 88 / 0.34), oklch(0.62 0.16 330 / 0.22) 55%, transparent)",
              maskImage: `url(${capeHorizon})`,
              WebkitMaskImage: `url(${capeHorizon})`,
              maskSize: "100% 100%",
              WebkitMaskSize: "100% 100%",
              maskRepeat: "no-repeat",
              WebkitMaskRepeat: "no-repeat",
              maskPosition: "bottom",
              WebkitMaskPosition: "bottom",
            }}
          />

          <div className="relative z-10 flex flex-col items-center text-center">
            <h1 className="mt-7 font-display text-[2.6rem] font-semibold leading-[0.95] tracking-tight text-gold-engraved sm:text-7xl">
              {HEADLINES[phase]}
            </h1>

            <p className="mt-6 max-w-xl text-sm leading-relaxed text-night-muted sm:text-base">
              {DESCRIPTIONS[phase]}
            </p>

            <hr aria-hidden="true" className="rule-gold my-9 w-full max-w-md" />

          </div>
        </section>

        <main className="mx-auto max-w-5xl px-4 pb-20 sm:px-5 sm:pb-28">
          {phase !== "post" && (
            <div className="space-y-8 sm:space-y-10">
              {showTapPrompt && selectedMessage && (
                <div className="fixed inset-x-0 bottom-0 z-50 px-4 pb-4 sm:static sm:px-0 sm:pb-0">
                <button
                  type="button"
                  onClick={() => {
                    setShowTapPrompt(false);
                    setPlaySignal((v) => v + 1);
                  }}
                  className="flex w-full items-center justify-center gap-3 rounded-2xl border border-accent/60 bg-night-deep/95 px-4 py-4 text-sm font-medium text-accent shadow-lg backdrop-blur transition hover:bg-accent/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:bg-accent/10"
                >
                  <Headphones className="h-5 w-5" aria-hidden="true" />
                  Tap to listen to today&rsquo;s verse &amp; prayer
                </button>
                </div>
              )}
              <div ref={journeyRef} className="panel-night rounded-3xl px-3 py-4 sm:px-6 sm:py-6">
                <JourneyMap
                  selectedDay={selectedDay}
                  currentDay={currentDay}
                  onSelectDay={goToDay}
                  onLockedDay={handleLockedDay}
                />
              </div>
              <p
                role="status"
                aria-live="polite"
                className={`text-center text-xs text-night-muted transition-opacity ${
                  lockedNotice ? "opacity-100" : "opacity-0"
                }`}
              >
                {lockedNotice ?? "\u00a0"}
              </p>
              {!closed && selectedMessage && (
                <DayDetail
                  day={selectedMessage}
                  onClose={() => setClosed(true)}
                  onPrev={() => goToDay(selectedDay - 1)}
                  onNext={() => goToDay(selectedDay + 1)}
                  canPrev={selectedDay > 1}
                  canNext={selectedDay < currentDay}
                  autoStart={autoStart}
                  playSignal={playSignal}
                  onAudioBlocked={() => setShowTapPrompt(true)}
                  youtubeUrl={clipUrls[selectedDay] ?? null}
                  onContinueToJourney={() =>
                    journeyRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
                  }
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
