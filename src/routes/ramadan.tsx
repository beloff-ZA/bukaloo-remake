import { useEffect, useRef, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import { RamadanHeader } from "@/components/RamadanHeader";
import { JourneyMap } from "@/components/JourneyMap";
import { DayDetail } from "@/components/DayDetail";
import { PostRamadan } from "@/components/PostRamadan";
import { Headphones, Moon, Lock } from "lucide-react";
import {
  PRAISE_VERSE,
  PRAISE_VERSE_ARABIC,
  dayMessages,
} from "@/lib/ramadan-data";
import { getSchedule } from "@/lib/public.functions";
import { track } from "@/lib/analytics";
import capeHorizon from "@/assets/cape-horizon.webp";

const searchSchema = z.object({
  day: z.coerce.number().int().optional(),
  qr: z.string().max(64).optional(),
});

const HEADLINES: Record<string, string> = {
  pre: "The special Ramadan Journey",
  during: "The special Ramadan Journey",
  post: "Post-Ramadan",
};

const DESCRIPTIONS: Record<string, string> = {
  pre: "The Ramadan Journey will open when Ramadan is confirmed.",
  during: "Thirty nights of reflection, verses and voice-guided prayer.",
  post: "Thank you for walking the thirty nights with Bu-Ka.",
};

export const Route = createFileRoute("/ramadan")({
  validateSearch: searchSchema,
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
  const { day: searchDay } = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  const [closed, setClosed] = useState(false);
  const [lockedNotice, setLockedNotice] = useState<string | null>(null);
  const [autoStart, setAutoStart] = useState(false);
  const [showTapPrompt, setShowTapPrompt] = useState(false);
  const [playSignal, setPlaySignal] = useState(0);

  useEffect(() => {
    track("page_view", { key: "ramadan" });
  }, []);

  const phase = schedule.phase;
  // Only days already reached by the confirmed schedule are unlocked. 0 = all locked.
  const currentDay = phase === "during" ? (schedule.dayNumber ?? 0) : 0;
  const selectedDay =
    searchDay && searchDay >= 1 && searchDay <= currentDay ? searchDay : currentDay;
  const selectedMessage =
    currentDay >= 1 ? dayMessages.find((d) => d.day === selectedDay) : undefined;

  // Validated QR entry only: attempt the voice-guided sequence once per session.
  const autoStartResolved = useRef(false);
  useEffect(() => {
    if (autoStartResolved.current) return;
    if (!schedule.qrVerified || !selectedMessage || !selectedMessage.hasVoiceClip) return;
    autoStartResolved.current = true;
    const key = `buka.qrAudio.ramadan.${selectedMessage.day}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
    setAutoStart(true);
  }, [schedule.qrVerified, selectedMessage]);

  function goToDay(day: number) {
    setClosed(false);
    void navigate({ search: (prev) => ({ ...prev, day }), replace: true });
  }

  function handleLockedDay() {
    setLockedNotice("This day will unlock during Ramadan");
  }

  return (
    <div className="relative min-h-screen bg-night-deep text-night-fg">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[70vh] starfield opacity-70" />

      <div className="relative">
        <RamadanHeader phase={phase} dayNumber={schedule.dayNumber} />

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
            <span className="flex items-center gap-2 rounded-full border border-night-border px-4 py-1.5 text-[10px] font-medium uppercase tracking-[0.42em] text-gold-etched">
              <Moon className="h-3.5 w-3.5 -rotate-12 text-accent" />
              Bu-ka Ramadan
            </span>

            <h1 className="mt-7 font-display text-[2.6rem] font-semibold leading-[0.95] tracking-tight text-gold-engraved sm:text-7xl">
              {HEADLINES[phase]}
            </h1>

            <p className="mt-6 max-w-xl text-sm leading-relaxed text-night-muted sm:text-base">
              {DESCRIPTIONS[phase]}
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
          {phase !== "post" && (
            <div className="space-y-8 sm:space-y-10">
              {showTapPrompt && selectedMessage && (
                <button
                  type="button"
                  onClick={() => {
                    setShowTapPrompt(false);
                    setPlaySignal((v) => v + 1);
                  }}
                  className="flex w-full items-center justify-center gap-3 rounded-2xl border border-accent/50 bg-accent/10 px-4 py-4 text-sm font-medium text-accent transition hover:bg-accent/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <Headphones className="h-5 w-5" aria-hidden="true" />
                  Tap to listen to today&rsquo;s verse &amp; prayer
                </button>
              )}
              {phase === "pre" && (
                <div className="mx-auto flex max-w-2xl items-start gap-3 rounded-3xl border border-night-border bg-white/[0.04] px-5 py-5 text-left sm:px-7">
                  <Lock className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.28em] text-gold-etched">
                      Journey locked
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-night-muted">
                      Day 1 will unlock when Ramadan begins. Each night then opens in turn, one day
                      at a time.
                    </p>
                  </div>
                </div>
              )}
              <div className="panel-night rounded-3xl px-3 py-4 sm:px-6 sm:py-6">
                <JourneyMap
                  selectedDay={phase === "pre" ? 1 : selectedDay}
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
