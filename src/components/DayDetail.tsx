import { useEffect, useState } from "react";
import { AudioPlayer } from "@/components/AudioPlayer";
import { MoonPhase } from "@/components/MoonPhase";
import { ChevronLeft, ChevronRight, Download, Loader2, Share2, Star, X } from "lucide-react";
import type { DayMessage } from "@/lib/ramadan-data";
import { formatDayDate, getMoonPhase } from "@/lib/ramadan-calendar";
import { canShareFiles, downloadBlob, renderShareCard } from "@/lib/share-image";
import { track } from "@/lib/analytics";
import { getJourneyStage } from "@/lib/journey-stages";
import day1Hero from "@/assets/day1-hero.png.asset.json";
import kaabaNight from "@/assets/kaaba-night.jpg.asset.json";
import iftarCapeEvening from "@/assets/iftar-cape-evening.webp";

const ARABIC_FONT = '"Amiri", "Noto Naskh Arabic", serif';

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

function SectionDivider({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-3 sm:gap-5">
      <span aria-hidden="true" className="rule-gold hidden flex-1 sm:block" />
      <span aria-hidden="true" className="text-accent/70">
        ◇
      </span>
      <h4 className="text-[10px] font-semibold uppercase tracking-[0.34em] text-gold-etched sm:text-[11px]">
        {label}
      </h4>
      <span aria-hidden="true" className="text-accent/70">
        ◇
      </span>
      <span aria-hidden="true" className="rule-gold hidden flex-1 sm:block" />
    </div>
  );
}

function NumberBadge({ n }: { n: number }) {
  return (
    <span
      aria-hidden="true"
      className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-accent/45 bg-accent/10 text-sm font-semibold tabular-nums text-gold-etched sm:h-11 sm:w-11"
      style={{ clipPath: "polygon(50% 0,93% 25%,93% 75%,50% 100%,7% 75%,7% 25%)" }}
    >
      {String(n).padStart(2, "0")}
    </span>
  );
}

function CornerDetail({ className }: { className: string }) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute h-16 w-16 geo-ornament opacity-40 ${className}`}
    />
  );
}

/** Highlights the day's theme word and a few reflective keywords in gold. */
function highlightTheme(text: string, theme: string) {
  const words = [theme, "faith", "gratitude", "mercy", "patience", "kindness", "forgiveness"]
    .filter(Boolean)
    .map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const re = new RegExp(`(${words.join("|")})`, "gi");
  return text.split(re).map((part, i) =>
    words.some((w) => new RegExp(`^${w}$`, "i").test(part)) ? (
      <strong key={i} className="font-semibold text-gold-etched">
        {part}
      </strong>
    ) : (
      <span key={i}>{part}</span>
    ),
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
}: DayDetailProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const moon = getMoonPhase(day.day);

  useEffect(() => {
    track("content_view", { dayNumber: day.day });
  }, [day.day]);

  const extraVerses = day.extraVerses ?? [];
  const stage = getJourneyStage(day.day);
  const readings = [
    { arabic: day.quranArabic, english: day.quranMessage },
    ...extraVerses,
  ];
  const intention = `Carry the spirit of ${day.title} into one small, deliberate act today.`;
  const shareTitle = `Bu-Ka Ramadan — Day ${day.day}: ${day.title}`;
  const shareText = `Day ${day.day} – ${day.title}\n\n${day.message}\n\n${day.quranArabic}\n\n${day.quranMessage}${extraVerses
    .map((v) => `\n\n${v.arabic}\n\n${v.english}`)
    .join("")}\n\nShared from the Bu-Ka Ramadan Journey`;
  const pageUrl = typeof window !== "undefined" ? window.location.href : "";
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(
    `${shareTitle}\n\n${shareText}${pageUrl ? `\n\n${pageUrl}` : ""}`,
  )}`;

  async function handleShareText() {
    setError(null);
    track("share", { dayNumber: day.day, key: `text-${day.day}` });
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: shareTitle,
          text: shareText,
          ...(pageUrl ? { url: pageUrl } : {}),
        });
        return;
      } catch (err) {
        if ((err as Error)?.name === "AbortError") return;
      }
    }
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  }
  const arabicOpening =
    "Bismillāhir-Raḥmānir-Raḥīm. Assalāmu ʿalaykum wa raḥmatullāhi wa barakātuh.";
  const englishOpening =
    "In the name of Allah, the Most Compassionate, the Most Merciful. Let us quiet our hearts and turn sincerely to Allah.";
  const stageName = stage?.title ?? day.title;
  const guidedPrayer = `O Allah, let the spirit of ${stageName} settle within our hearts. Guide us to live this intention sincerely in our words, choices, and actions.`;
  const closingPrayer = `O Allah, let the words we have heard settle within our hearts. Guide our words, choices, and actions toward what pleases You. Forgive our shortcomings, accept our worship and our fasting, and draw us closer to You. Ameen.`;

  const audioSegments: { lang: "ar" | "en"; text: string }[] = [
    { lang: "ar", text: arabicOpening },
    { lang: "en", text: englishOpening },
    // Today's stage, its caption and the Name of Allah, so listeners receive
    // the same framing as sighted readers.
    {
      lang: "en" as const,
      text: `Day ${day.day} of Ramadan. ${stageName}${stage?.subtitle ? ` — ${stage.subtitle}` : ""}.`,
    },
    ...(stage?.caption ? [{ lang: "en" as const, text: stage.caption }] : []),
    ...(stage?.nameOfAllah
      ? [{ lang: "en" as const, text: `Today's name of Allah: ${stage.nameOfAllah}.` }]
      : []),
    // The box-door message is read first so listeners receive the same
    // information as sighted readers, then the Extended Message page copy.
    ...(day.flapMessage
      ? [
          { lang: "en" as const, text: `Today's box message: ${day.flapMessage}` },
        ]
      : []),
    { lang: "en", text: guidedPrayer },
    { lang: "en", text: day.message },
    { lang: "en", text: "Today's reading from the Qur'an." },
    ...readings.flatMap((r) => [
      { lang: "ar" as const, text: r.arabic },
      { lang: "en" as const, text: r.english },
    ]),
    { lang: "en", text: closingPrayer },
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
          {day.hasVoiceClip && (
            <span className="mt-5 inline-block rounded-full border border-accent/50 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-etched">
              Voice-guided prayer
            </span>
          )}
        </div>
      </header>

      <div className="space-y-10 px-5 py-10 sm:px-10 sm:py-14">
        {/* Box-door (inside flap) message — short, client-verified copy. */}
        {day.flapMessage && (
          <section className="relative overflow-hidden rounded-[26px] border border-accent/40 bg-accent/[0.07] px-5 py-6 text-center sm:px-9 sm:py-8">
            <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-gold-etched">
              From your Ramadan box
            </p>
            <p className="mt-3 font-display text-xl leading-snug text-gold-engraved sm:text-2xl">
              {day.flapMessage}
            </p>
          </section>
        )}

        {/* Reflection — editorial split */}
        <section className="space-y-5">
          <SectionDivider label="Today's reflection" />

          <div className="verse-panel relative overflow-hidden rounded-[26px]">
            <CornerDetail className="left-0 top-0" />
            <div className="grid items-stretch gap-0 lg:grid-cols-[1.05fr_1fr]">
              <div className="relative z-10 p-6 sm:p-9 lg:p-11">
                <p className="font-display text-xl leading-[1.55] text-night-fg sm:text-2xl lg:text-[1.7rem]">
                  {highlightTheme(day.message, day.title)}
                </p>

                <div className="mt-7 flex items-center gap-4 rounded-2xl border border-accent/30 bg-white/[0.05] p-4 sm:p-5">
                  <span
                    aria-hidden="true"
                    className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-accent/45 text-accent"
                  >
                    <Star className="h-4 w-4" />
                  </span>
                  <span aria-hidden="true" className="h-10 w-px bg-accent/30" />
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-gold-etched">
                      Today&apos;s intention
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-night-fg/90">{intention}</p>
                  </div>
                  <ChevronRight aria-hidden="true" className="ml-auto h-4 w-4 shrink-0 text-accent/60" />
                </div>
              </div>

              <div className="relative min-h-[240px] lg:min-h-full">
                <img
                  src={day1Hero.url}
                  alt="Moonlit desert dunes beneath a crescent moon"
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover lg:arch-frame"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[oklch(0.22_0.08_308_/_0.9)] via-transparent to-transparent lg:bg-gradient-to-r lg:from-[oklch(0.22_0.08_308)] lg:via-[oklch(0.22_0.08_308_/_0.25)] lg:to-transparent"
                />
                <svg
                  aria-hidden="true"
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block"
                >
                  <path
                    d="M0 100 L0 34 C0 14 8 2 22 2 C36 2 44 14 44 34 L44 100"
                    fill="none"
                    stroke="oklch(0.82 0.13 85 / 0.55)"
                    strokeWidth="0.4"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
              </div>
            </div>
          </div>
        </section>

        {/* Reading */}

        {/* Cape-evening iftar panel — editorial support for the unlocked day. */}
        <figure className="relative overflow-hidden rounded-[26px] border border-night-border">
          <img
            src={iftarCapeEvening}
            alt="A family sharing iftar on a Cape Town rooftop at twilight, with Bo-Kaap houses, lanterns and a crescent moon"
            width={1400}
            height={788}
            loading="lazy"
            className="h-full w-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[oklch(0.19_0.08_308_/_0.92)] via-[oklch(0.19_0.08_308_/_0.25)] to-transparent"
          />
          <figcaption className="absolute inset-x-0 bottom-0 px-5 pb-5 text-[11px] uppercase tracking-[0.28em] text-gold-etched sm:px-8">
            Shared reflection at iftar
          </figcaption>
        </figure>

        <section className="space-y-4 sm:space-y-5">
          <SectionDivider label="Today's reading" />

          {readings[0] && (
            <article className="verse-panel relative overflow-hidden rounded-[26px] px-5 py-8 sm:px-10 sm:py-11">
              <CornerDetail className="right-0 top-0" />
              <div className="relative z-10 flex flex-col items-center gap-5 sm:flex-row sm:items-start sm:gap-8">
                <NumberBadge n={1} />
                <div className="min-w-0 flex-1 text-center">
                  <p
                    dir="rtl"
                    lang="ar"
                    className="text-[1.7rem] leading-[2.1] text-gold-engraved sm:text-4xl"
                    style={{ fontFamily: ARABIC_FONT }}
                  >
                    {readings[0].arabic}
                  </p>
                  <Ornament />
                  <p className="mx-auto max-w-2xl text-sm leading-relaxed text-night-fg/90 sm:text-base">
                    {readings[0].english}
                  </p>
                </div>
                <span aria-hidden="true" className="hidden w-10 shrink-0 sm:block" />
              </div>
            </article>
          )}

          {readings.length > 1 && (
            <div className="grid gap-4 md:grid-cols-2">
              {readings.slice(1).map((verse, i) => (
                <article
                  key={verse.english}
                  className="verse-panel relative overflow-hidden rounded-[22px] p-5 sm:p-7"
                >
                  <CornerDetail className="bottom-0 left-0" />
                  <div className="relative z-10 flex items-start gap-4">
                    <NumberBadge n={i + 2} />
                    <div className="min-w-0 flex-1">
                      <p
                        dir="rtl"
                        lang="ar"
                        className="text-lg leading-[2] text-night-fg sm:text-xl"
                        style={{ fontFamily: ARABIC_FONT }}
                      >
                        {verse.arabic}
                      </p>
                      <hr aria-hidden="true" className="rule-gold my-4" />
                      <p className="text-sm leading-relaxed text-night-fg/85">{verse.english}</p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Contemplation image */}
        <figure className="overflow-hidden rounded-3xl border border-night-border">
          <img
            src={kaabaNight.url}
            alt="The Kaaba illuminated at night beneath a starlit sky, worshippers circling in devotion"
            width={1344}
            height={768}
            loading="lazy"
            className="h-64 w-full object-cover sm:h-96"
          />
          <figcaption className="bg-white/[0.05] px-4 py-3 text-center text-xs italic text-night-muted">
            One direction, one intention — hearts turned together in this month of mercy.
          </figcaption>
        </figure>

        {/* Closing dua */}
        <section className="space-y-4">
          <SectionDivider label="Closing dua" />
          <div className="relative overflow-hidden rounded-[26px] border border-accent/30 bg-white/[0.04] px-5 py-7 text-center sm:px-10 sm:py-9">
            <CornerDetail className="left-0 top-0" />
            <p className="relative z-10 mx-auto max-w-2xl text-sm leading-relaxed text-night-fg/90 sm:text-base">
              {closingPrayer}
            </p>
          </div>
        </section>

        {/* Actions */}
        <section className="rounded-3xl border border-night-border bg-white/[0.04] p-5 sm:p-6">
          {day.hasVoiceClip ? (
            <AudioPlayer
              text={recitation}
              title={`Day ${day.day}: ${day.title} — Voice-guided prayer`}
              caption="Tap play for the opening, today's box message, the guided prayer and the Quran reading. Automated guided voice — the approved recording is still pending."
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
          <div className="mt-5 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={handleShareText}
              title="Share today's reading"
              aria-label="Share today's reading"
              className="group inline-flex h-12 w-12 items-center justify-center rounded-full border border-accent/50 bg-white/[0.05] text-accent transition hover:border-accent hover:bg-accent/15 hover:shadow-[0_0_20px_-8px_oklch(0.82_0.13_85_/_0.45)] active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <Share2 className="h-5 w-5 transition group-hover:scale-105" />
            </button>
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
            <p role="alert" className="mt-3 text-sm text-destructive">
              {error}
            </p>
          )}
        </section>
      </div>
    </article>
  );
}
