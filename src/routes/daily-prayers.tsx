import { useEffect, useRef, useState } from "react";
import { createFileRoute, Link, useNavigate, useSearch } from "@tanstack/react-router";
import { ArrowRight, CalendarDays, ChevronDown, Download, Headphones, Instagram, Lock, Moon, Share2, Star } from "lucide-react";
import { AmeenButton } from "@/components/AmeenButton";
import { AudioPlayer } from "@/components/AudioPlayer";
import { DailyJourney } from "@/components/DailyJourney";
import { getToday } from "@/lib/public.functions";
import { rememberQrSlug, track } from "@/lib/analytics";
import { canShareFiles, downloadBlob, renderVerseCard } from "@/lib/share-image";
import dailyHero from "@/assets/daily-hero.png.asset.json";

const ARABIC_FONT = '"Amiri", "Noto Naskh Arabic", serif';

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12.04 2c-5.5 0-9.96 4.46-9.96 9.96 0 1.76.46 3.48 1.34 5L2 22l5.16-1.35a9.93 9.93 0 0 0 4.88 1.27h.01c5.5 0 9.96-4.46 9.96-9.96A9.9 9.9 0 0 0 19.1 4.9 9.9 9.9 0 0 0 12.04 2Zm0 1.8a8.1 8.1 0 0 1 8.16 8.16c0 4.5-3.66 8.16-8.16 8.16a8.2 8.2 0 0 1-4.18-1.14l-.3-.18-3.06.8.82-2.99-.2-.31a8.1 8.1 0 0 1-1.24-4.34c0-4.5 3.66-8.16 8.16-8.16Zm-2.5 4.06c-.18 0-.47.07-.72.34-.25.27-.95.93-.95 2.26 0 1.33.97 2.62 1.1 2.8.14.18 1.9 2.9 4.6 3.96 2.25.88 2.7.71 3.19.66.49-.04 1.58-.64 1.8-1.27.22-.62.22-1.16.16-1.27-.07-.11-.25-.18-.52-.31-.27-.14-1.58-.78-1.83-.87-.24-.09-.42-.13-.6.14-.17.27-.68.87-.83 1.05-.16.18-.31.2-.58.07-.27-.14-1.13-.42-2.15-1.33-.8-.71-1.33-1.58-1.49-1.85-.15-.27-.01-.42.12-.55.12-.12.27-.31.4-.47.14-.16.18-.27.27-.45.09-.18.05-.34-.02-.47-.07-.14-.6-1.45-.83-1.98-.21-.51-.43-.44-.6-.45h-.5Z" />
    </svg>
  );
}

function Ornament() {
  return (
    <div aria-hidden="true" className="flex items-center justify-center gap-3 py-1">
      <span className="h-px w-14 bg-gradient-to-r from-transparent to-accent/60" />
      <Star className="h-3 w-3 text-accent" />
      <span className="h-px w-14 bg-gradient-to-l from-transparent to-accent/60" />
    </div>
  );
}

function SectionLabel({ children }: { children: string }) {
  return (
    <h2 className="text-[10px] font-semibold uppercase tracking-[0.32em] text-gold-etched sm:text-[11px]">
      {children}
    </h2>
  );
}

export const Route = createFileRoute("/daily-prayers")({
  validateSearch: (search: Record<string, unknown>) => ({
    qr: typeof search["qr"] === "string" ? search["qr"].slice(0, 64) : undefined,
    d: typeof search["d"] === "string" ? search["d"].slice(0, 5) : undefined,
  }),
  loaderDeps: ({ search }) => ({ d: search.d, qr: search.qr }),
  loader: ({ deps }) => getToday({ data: { date: deps.d, qr: deps.qr } }),
  head: () => ({
    meta: [
      { title: "Bu-Ka Daily Prayers & Verses" },
      {
        name: "description",
        content:
          "Bu-Ka Daily Prayers & Verses — a new verse, reflection and voice-guided prayer every day.",
      },
      { property: "og:title", content: "Bu-Ka Daily Prayers & Verses" },
      {
        property: "og:description",
        content: "A new verse, reflection and voice-guided prayer every day.",
      },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
      { property: "og:url", content: "https://bu-ka.co.za/daily-prayers" },
    ],
    links: [{ rel: "canonical", href: "https://bu-ka.co.za/daily-prayers" }],
  }),
  component: TodayPage,
});

function TodayPage() {
  const payload = Route.useLoaderData();
  const { qr } = useSearch({ from: "/daily-prayers" });
  const navigate = useNavigate({ from: "/daily-prayers" });
  const [showJourney, setShowJourney] = useState(false);
  const content = payload.content;
  const day = content?.dayNumber ?? null;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [autoStart, setAutoStart] = useState(false);
  const [showTapPrompt, setShowTapPrompt] = useState(false);
  const [playSignal, setPlaySignal] = useState(0);

  useEffect(() => {
    if (qr) rememberQrSlug(qr);
    track("page_view", { key: "today" });
    if (content) track("content_view", { dayNumber: day });
  }, [qr, content, day]);

  // Validated QR entry only: attempt the voice-guided sequence exactly once per
  // session and content item, immediately on hydration.
  const autoStartResolved = useRef(false);
  useEffect(() => {
    if (autoStartResolved.current) return;
    if (!payload.qrVerified || !content?.audioEnabled) return;
    autoStartResolved.current = true;
    const key = `buka.qrAudio.${content.id}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
    setAutoStart(true);
  }, [payload.qrVerified, content]);

  if (!content) {
    return (
      <main className="bg-night-deep min-h-screen px-4 py-20">
        <div className="panel-night mx-auto w-full max-w-xl rounded-[28px] px-6 py-14 text-center sm:px-10">
          <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-accent/80">
            Bu-ka · {payload.todayLabel}
          </p>
          <h1 className="mt-6 font-display text-3xl text-gold-engraved">
            Today&rsquo;s reflection is being prepared
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-night-muted">
            Please check back shortly — a new reading is on its way.
          </p>
        </div>
      </main>
    );
  }

  const theme = content.title || "Today's reflection";
  const readings = [
    ...(content.quranArabic || content.quranTranslation
      ? [{ arabic: content.quranArabic ?? "", english: content.quranTranslation ?? "" }]
      : []),
    ...content.extraVerses,
  ];

  const arabicOpening =
    "Bismillāhir-Raḥmānir-Raḥīm. Assalāmu ʿalaykum wa raḥmatullāhi wa barakātuh.";
  const englishOpening =
    "In the name of Allah, the Most Compassionate, the Most Merciful. Let us quiet our hearts and turn sincerely to Allah.";

  // Order: brief opening → Qur'an Arabic → English translation → reflection /
  // guidance → closing dua. No music, singing, adhan simulation or effects.
  const audioSegments: { lang: "ar" | "en"; text: string }[] = [
    { lang: "ar", text: arabicOpening },
    { lang: "en", text: englishOpening },
    ...(readings.length ? [{ lang: "en" as const, text: "Today's reading from the Qur'an." }] : []),
    ...readings.flatMap((r) => [
      ...(r.arabic ? [{ lang: "ar" as const, text: r.arabic }] : []),
      ...(r.english ? [{ lang: "en" as const, text: r.english }] : []),
    ]),
    ...(content.guidedOpening ? [{ lang: "en" as const, text: content.guidedOpening }] : []),
    ...(content.reflection ? [{ lang: "en" as const, text: content.reflection }] : []),
    ...(content.closingPrayer ? [{ lang: "en" as const, text: content.closingPrayer }] : []),
  ];
  const recitation = audioSegments.map((s) => s.text).join("\n\n");

  const shareTitle = `Bu-ka — Today's Verse & Prayer: ${theme}`;
  // Canonical public URL — never carries preview-only date or unlock parameters.
  const pageUrl = typeof window !== "undefined" ? `${window.location.origin}/daily-prayers` : "";

  const verseText = [
    `${theme} · ${payload.displayLabel}`,
    content.quranArabic,
    content.quranTranslation,
    content.quranReference,
  ]
    .filter(Boolean)
    .join("\n\n");

  async function buildVerseFile(): Promise<File> {
    const blob = await renderVerseCard({
      dateLabel: payload.displayLabel,
      theme,
      arabic: content!.quranArabic ?? "",
      translation: content!.quranTranslation ?? "",
      ...(content!.quranReference ? { reference: content!.quranReference } : {}),
    });
    return new File([blob], "bu-ka-todays-verse.png", { type: "image/png" });
  }

  async function shareVerse(platform: "native" | "whatsapp" | "instagram") {
    setError(null);
    setNotice(null);
    setBusy(true);
    try {
      const file = await buildVerseFile();
      const canFiles = canShareFiles([file]);

      if (canFiles) {
        try {
          await navigator.share({ files: [file], title: shareTitle, text: verseText });
          track("share", { key: `today-${content!.id}`, platform });
          return;
        } catch (err) {
          if ((err as Error)?.name === "AbortError") return;
        }
      }

      if (platform === "instagram") {
        downloadBlob(file, file.name);
        track("share", { key: `today-${content!.id}`, platform: "instagram" });
        setNotice("Verse card downloaded — open Instagram to share it.");
        return;
      }

      if (platform === "native" && typeof navigator?.share === "function") {
        try {
          await navigator.share({
            title: shareTitle,
            text: verseText,
            ...(pageUrl ? { url: pageUrl } : {}),
          });
          track("share", { key: `today-${content!.id}`, platform: "native" });
          return;
        } catch (err) {
          if ((err as Error)?.name === "AbortError") return;
        }
      }

      window.open(
        `https://wa.me/?text=${encodeURIComponent(
          `${verseText}${pageUrl ? `\n\n${pageUrl}` : ""}`,
        )}`,
        "_blank",
        "noopener,noreferrer",
      );
      track("share", { key: `today-${content!.id}`, platform: "whatsapp" });
    } catch {
      setError("Could not prepare the verse card. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function handleVerseDownload() {
    setError(null);
    setNotice(null);
    setBusy(true);
    try {
      const file = await buildVerseFile();
      downloadBlob(file, file.name);
      track("download", { key: `today-${content!.id}`, platform: "image" });
    } catch {
      setError("Could not create the image. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  const iconButton =
    "grid h-12 w-12 place-items-center rounded-full border border-accent/45 bg-accent/10 text-accent transition hover:bg-accent/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50";

  const heroSrc = content.imageUrl || dailyHero.url;
  const progress = Math.round((payload.dayOfYear / payload.totalDays) * 100);

  return (
    <main className="bg-night-deep min-h-screen pb-20">
      <div className="mx-auto w-full max-w-3xl px-4 pt-5 sm:px-6 sm:pt-8">
        {showTapPrompt && content.audioEnabled && (
          <button
            type="button"
            onClick={() => {
              setShowTapPrompt(false);
              setPlaySignal((v) => v + 1);
            }}
            className="mb-4 flex w-full items-center justify-center gap-3 rounded-2xl border border-accent/50 bg-accent/10 px-4 py-4 text-sm font-medium text-accent transition hover:bg-accent/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <Headphones className="h-5 w-5" aria-hidden="true" />
            Tap to listen to today&rsquo;s verse &amp; prayer
          </button>
        )}

        {/* Cinematic hero */}
        <header className="relative isolate overflow-hidden rounded-[26px]">
          <img
            src={heroSrc}
            alt="A crescent moon over a moonlit desert with a distant mosque and a glowing lantern"
            className="absolute inset-0 -z-10 h-full w-full object-cover object-[72%_center] sm:object-[60%_center]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-gradient-to-t from-[oklch(0.16_0.06_308_/_0.95)] via-[oklch(0.16_0.06_308_/_0.55)] to-[oklch(0.16_0.06_308_/_0.25)]"
          />
          <div className="flex min-h-[340px] flex-col justify-between gap-10 p-5 sm:min-h-[440px] sm:p-9">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
              <p className="min-w-0 truncate text-[11px] font-semibold uppercase tracking-[0.3em] text-accent/90">
                Bu-Ka
              </p>
              <span className="shrink-0 rounded-full border border-white/15 bg-black/30 px-3 py-1.5 text-[11px] font-medium text-primary-foreground/90 backdrop-blur-sm">
                {payload.displayLabel}
              </span>
            </div>

            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-accent/85">
                Daily Prayers &amp; Verses
              </p>
              <h1 className="mt-2 font-display text-[2.1rem] leading-[1.1] text-gold-engraved sm:text-6xl">
                {payload.mode === "ramadan" && day ? `Day ${day} · ` : ""}
                {theme}
              </h1>
              {payload.mode !== "ramadan" && (
                <div className="mt-6 max-w-sm">
                  <div className="flex items-baseline justify-between text-[11px] tracking-wide text-primary-foreground/75">
                    <span>
                      Day {payload.dayOfYear} of {payload.totalDays}
                    </span>
                    <span className="tabular-nums">{progress}%</span>
                  </div>
                  <div
                    className="mt-2 h-[3px] w-full overflow-hidden rounded-full bg-white/15"
                    role="progressbar"
                    aria-label="Progress through the daily prayer journey"
                    aria-valuenow={payload.dayOfYear}
                    aria-valuemin={1}
                    aria-valuemax={payload.totalDays}
                  >
                    <span
                      className="block h-full rounded-full bg-accent"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="mt-8 space-y-8 sm:mt-10 sm:space-y-10">
          {/* Quran */}
          {readings.length > 0 && (
            <section className="rounded-[26px] border border-accent/20 bg-white/[0.045] px-5 py-8 shadow-[0_24px_60px_-40px_oklch(0_0_0_/_0.9)] sm:px-10 sm:py-11">
              {readings.map((r, i) => (
                <div key={i} className={i > 0 ? "mt-9 border-t border-accent/15 pt-9" : ""}>
                  {r.arabic && (
                    <p
                      dir="rtl"
                      lang="ar"
                      className="break-words text-center text-[1.6rem] leading-[2.15] text-gold-engraved sm:text-[2.1rem]"
                      style={{ fontFamily: ARABIC_FONT }}
                    >
                      {r.arabic}
                    </p>
                  )}
                  {r.arabic && r.english && <Ornament />}
                  {r.english && (
                    <p className="mx-auto max-w-xl text-center text-[16px] leading-relaxed text-night-fg sm:text-[17px]">
                      {r.english}
                    </p>
                  )}
                  {i === 0 &&
                    content.quranReference &&
                    !(r.english ?? "").includes(content.quranReference) && (
                      <p className="mt-4 text-center text-xs font-medium tracking-[0.16em] text-accent/90">
                        {content.quranReference}
                      </p>
                    )}
                </div>
              ))}

              {/* Share today's verse — verse card only, never the reflection or prayer */}
              <div className="mt-9 border-t border-accent/15 pt-7">
                <p className="text-center text-xs font-medium tracking-wide text-night-muted">
                  Share today&rsquo;s verse
                </p>
                <div className="mt-4 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
                  <button
                    type="button"
                    onClick={() => void shareVerse("native")}
                    disabled={busy}
                    title="Share today's verse"
                    aria-label="Share today's verse"
                    className={iconButton}
                  >
                    <Share2 className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void shareVerse("whatsapp")}
                    disabled={busy}
                    title="Share today's verse on WhatsApp"
                    aria-label="Share today's verse on WhatsApp"
                    className={iconButton}
                  >
                    <WhatsAppIcon className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void shareVerse("instagram")}
                    disabled={busy}
                    title="Share today's verse to Instagram"
                    aria-label="Share today's verse to Instagram"
                    className={iconButton}
                  >
                    <Instagram className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleVerseDownload()}
                    disabled={busy}
                    title="Download today's verse card"
                    aria-label="Download today's verse card"
                    className={iconButton}
                  >
                    <Download className="h-5 w-5" />
                  </button>
                </div>
                {notice && (
                  <p role="status" className="mt-3 text-center text-xs text-night-muted">
                    {notice}
                  </p>
                )}
                {error && (
                  <p role="alert" className="mt-3 text-center text-xs text-destructive">
                    {error}
                  </p>
                )}
              </div>
            </section>
          )}

          {/* Reflection */}
          {content.reflection && (
            <section className="px-1 sm:px-2">
              <SectionLabel>Reflection</SectionLabel>
              <p className="mt-4 text-[17px] leading-[1.85] text-night-fg/90 sm:text-lg">
                {content.reflection}
              </p>
            </section>
          )}

          {/* Voice-guided prayer */}
          <section className="rounded-[26px] border border-night-border bg-white/[0.035] px-5 py-7 sm:px-9 sm:py-9">
            <SectionLabel>Voice-guided prayer</SectionLabel>
            {content.guidedOpening && (
              <p className="mt-4 text-[16px] leading-[1.8] text-night-fg/85">
                {content.guidedOpening}
              </p>
            )}
            {content.audioEnabled && (
              <div className="mt-6">
                <AudioPlayer
                  title={`${theme} — Voice-guided prayer`}
                  text={recitation}
                  segments={audioSegments}
                  autoStart={autoStart}
                  playSignal={playSignal}
                  onBlocked={() => setShowTapPrompt(true)}
                  onPlay={() => track("audio_play", { key: `today-${content.id}` })}
                />
              </div>
            )}
          </section>

          {/* Closing dua */}
          {content.closingPrayer && (
            <section className="px-1 sm:px-2">
              <SectionLabel>Closing dua</SectionLabel>
              <p className="mt-4 text-[17px] italic leading-[1.85] text-night-fg/85">
                {content.closingPrayer}
              </p>
              <AmeenButton contentItemId={content.id} />
            </section>
          )}

          {/* Annual journey */}
          {payload.mode !== "ramadan" && (
            <section className="rounded-[26px] border border-night-border bg-white/[0.03] px-4 py-4 sm:px-6">
              <button
                type="button"
                onClick={() => setShowJourney((v) => !v)}
                aria-expanded={showJourney}
                className="flex w-full items-center justify-between gap-3 rounded-xl px-1 py-2 text-left text-sm text-night-fg/90 transition hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <CalendarDays className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                  <span className="truncate">Daily Prayer Journey</span>
                </span>
                <ChevronDown
                  aria-hidden="true"
                  className={`h-4 w-4 shrink-0 text-accent transition ${showJourney ? "rotate-180" : ""}`}
                />
              </button>
              {showJourney && (
                <div className="mt-5 pb-2">
                  <DailyJourney
                    todayKey={payload.schedule.today.slice(5)}
                    selectedKey={payload.displayKey}
                    approvedKeys={payload.approvedKeys}
                    onSelect={(key) =>
                      void navigate({ search: (prev) => ({ ...prev, d: key }), replace: true })
                    }
                  />
                  <p className="mt-4 text-center text-[11px] text-night-muted">
                    Future dates stay locked. Past dates open once their reading is approved.
                  </p>
                </div>
              )}
            </section>
          )}

          {payload.schedule.phase === "pre" ? (
            <Link
              to="/ramadan"
              search={{ day: undefined }}
              aria-label="View the locked Ramadan Journey"
              className="group mx-auto flex w-full max-w-xl items-center gap-4 rounded-[24px] border border-accent/25 bg-white/[0.04] px-5 py-4 text-left transition hover:border-accent/55 hover:bg-accent/[0.07] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:px-6"
            >
              <span className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-accent/35 bg-accent/10">
                <Moon className="h-5 w-5 -rotate-12 text-accent" aria-hidden="true" />
                <span className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full border border-accent/35 bg-night-deep">
                  <Lock className="h-2.5 w-2.5 text-accent" aria-hidden="true" />
                </span>
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-display text-base text-gold-etched">
                  A special Ramadan Journey
                </span>
                <span className="mt-1 block text-xs leading-relaxed text-night-muted">
                  Explore the path ahead. Each day will unlock when Ramadan begins.
                </span>
              </span>
              <ArrowRight
                className="h-4 w-4 shrink-0 text-accent transition group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          ) : payload.schedule.phase === "during" ? (
            <p className="flex items-center justify-center gap-2 px-4 text-center text-xs tracking-wide text-night-muted">
              <Moon className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
              <Link
                to="/ramadan"
                search={{ day: undefined }}
                className="text-accent underline-offset-4 transition hover:underline"
              >
                Open the special Ramadan Journey
              </Link>
            </p>
          ) : null}
        </div>
      </div>
    </main>
  );
}
