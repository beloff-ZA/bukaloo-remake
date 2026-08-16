import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate, useSearch } from "@tanstack/react-router";
import { CalendarDays, Download, Headphones, Instagram, Moon, Share2, Star } from "lucide-react";
import { AudioPlayer } from "@/components/AudioPlayer";
import { DailyJourney } from "@/components/DailyJourney";
import { getToday } from "@/lib/public.functions";
import { rememberQrSlug, track } from "@/lib/analytics";
import { canShareFiles, downloadBlob, renderVerseCard } from "@/lib/share-image";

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

export const Route = createFileRoute("/today")({
  validateSearch: (search: Record<string, unknown>) => ({
    qr: typeof search["qr"] === "string" ? search["qr"].slice(0, 64) : undefined,
    d: typeof search["d"] === "string" ? search["d"].slice(0, 5) : undefined,
  }),
  loaderDeps: ({ search }) => ({ d: search.d }),
  loader: ({ deps }) => getToday({ data: { date: deps.d } }),
  head: () => ({
    meta: [
      { title: "Today's Verse & Prayer — Bu-ka" },
      {
        name: "description",
        content:
          "A daily Bu-ka verse, reflection and voice-guided prayer — a new reading every day.",
      },
      { property: "og:title", content: "Today's Verse & Prayer — Bu-ka" },
      {
        property: "og:description",
        content: "A daily Bu-ka verse, reflection and voice-guided prayer.",
      },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: TodayPage,
});

function TodayPage() {
  const payload = Route.useLoaderData();
  const { qr } = useSearch({ from: "/today" });
  const navigate = useNavigate({ from: "/today" });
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

  // QR entry: attempt the voice-guided sequence once per session.
  useEffect(() => {
    if (!qr || !content?.audioEnabled) return;
    const key = `buka.qrAudio.${content.id}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
    setAutoStart(true);
  }, [qr, content]);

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

  const audioSegments: { lang: "ar" | "en"; text: string }[] = [
    { lang: "ar", text: arabicOpening },
    { lang: "en", text: englishOpening },
    ...(content.guidedOpening ? [{ lang: "en" as const, text: content.guidedOpening }] : []),
    ...(content.reflection ? [{ lang: "en" as const, text: content.reflection }] : []),
    ...(readings.length ? [{ lang: "en" as const, text: "Today's reading from the Qur'an." }] : []),
    ...readings.flatMap((r) =>
      [
        ...(r.arabic ? [{ lang: "ar" as const, text: r.arabic }] : []),
        ...(r.english ? [{ lang: "en" as const, text: r.english }] : []),
      ],
    ),
    ...(content.closingPrayer ? [{ lang: "en" as const, text: content.closingPrayer }] : []),
  ];
  const recitation = audioSegments.map((s) => s.text).join("\n\n");

  const shareTitle = `Bu-ka — Today's Verse & Prayer: ${theme}`;
  const shareText = [
    `${theme} · ${payload.todayLabel}`,
    content.reflection,
    content.quranArabic,
    content.quranTranslation,
    content.quranReference,
    "Shared from Bu-ka",
  ]
    .filter(Boolean)
    .join("\n\n");
  // Canonical public URL — never carries preview-only date or unlock parameters.
  const pageUrl = typeof window !== "undefined" ? `${window.location.origin}/today` : "";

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

  return (
    <main className="bg-night-deep min-h-screen px-4 py-10 sm:py-16">
      <article className="panel-night mx-auto w-full max-w-2xl overflow-hidden rounded-[28px] px-5 py-10 sm:px-10 sm:py-14">
        {showTapPrompt && content.audioEnabled && (
          <button
            type="button"
            onClick={() => {
              setShowTapPrompt(false);
              setPlaySignal((v) => v + 1);
            }}
            className="mb-8 flex w-full items-center justify-center gap-3 rounded-2xl border border-accent/50 bg-accent/10 px-4 py-4 text-sm font-medium text-accent transition hover:bg-accent/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <Headphones className="h-5 w-5" aria-hidden="true" />
            Tap to listen to today&rsquo;s verse &amp; prayer
          </button>
        )}
        <header className="text-center">
          <p className="text-[10px] font-semibold uppercase tracking-[0.32em] text-accent/80 sm:text-[11px]">
            Bu-ka
          </p>
          <h1 className="mt-4 font-display text-3xl leading-tight text-gold-engraved sm:text-5xl">
            Today&rsquo;s Verse &amp; Prayer
          </h1>
          <p className="mt-3 text-sm text-night-muted">{payload.displayLabel}</p>
          {payload.mode !== "ramadan" && (
            <div className="mx-auto mt-5 w-full max-w-xs">
              <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.24em] text-gold-etched">
                <span>
                  Day {payload.dayOfYear} of {payload.totalDays}
                </span>
                <span className="tabular-nums text-night-muted">
                  {Math.round((payload.dayOfYear / payload.totalDays) * 100)}%
                </span>
              </div>
              <div
                className="mt-2 h-[3px] w-full overflow-hidden rounded-full bg-white/10"
                role="progressbar"
                aria-label="Progress through the daily prayer journey"
                aria-valuenow={payload.dayOfYear}
                aria-valuemin={1}
                aria-valuemax={payload.totalDays}
              >
                <span
                  className="block h-full rounded-full bg-accent"
                  style={{ width: `${(payload.dayOfYear / payload.totalDays) * 100}%` }}
                />
              </div>
            </div>
          )}
          <div className="mt-6">
            <Ornament />
          </div>
        </header>

        {/* Theme */}
        <section className="mt-8 text-center">
          <SectionLabel>Today&rsquo;s theme</SectionLabel>
          <p className="mt-3 font-display text-2xl text-gold-engraved sm:text-3xl">
            {payload.mode === "ramadan" && day ? `Day ${day} · ` : ""}
            {theme}
          </p>
        </section>

        {/* Quran */}
        {readings.length > 0 && (
          <section className="mt-10 space-y-5">
            <SectionLabel>Quran reading</SectionLabel>
            {readings.map((r, i) => (
              <div
                key={i}
                className="rounded-2xl border border-night-border bg-white/[0.04] px-4 py-6 sm:px-7"
              >
                {r.arabic && (
                  <p
                    dir="rtl"
                    lang="ar"
                    className="break-words text-center text-xl leading-[2.1] text-gold-engraved sm:text-2xl"
                    style={{ fontFamily: ARABIC_FONT }}
                  >
                    {r.arabic}
                  </p>
                )}
                {r.english && (
                  <p className="mt-5 text-center text-[15px] leading-relaxed text-night-fg/90">
                    {r.english}
                  </p>
                )}
                {i === 0 &&
                  content.quranReference &&
                  !(r.english ?? "").includes(content.quranReference) && (
                  <p className="mt-3 text-center text-xs uppercase tracking-[0.18em] text-accent/80">
                    {content.quranReference}
                  </p>
                )}
              </div>
            ))}

            {/* Share today's verse — verse card only, never the reflection or prayer */}
            <div className="pt-2">
              <p className="text-center text-[10px] font-semibold uppercase tracking-[0.32em] text-gold-etched sm:text-[11px]">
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
          <section className="mt-10">
            <SectionLabel>Reflection</SectionLabel>
            <p className="mt-3 text-justify hyphens-auto text-[15px] leading-loose text-night-fg/85">
              {content.reflection}
            </p>
          </section>
        )}

        {/* Voice-guided prayer */}
        <section className="mt-10">
          <SectionLabel>Voice-guided prayer</SectionLabel>
          {content.guidedOpening && (
            <p className="mt-3 text-[15px] leading-loose text-night-fg/85">
              {content.guidedOpening}
            </p>
          )}
          {content.audioEnabled && (
            <div className="mt-5">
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

        {/* Closing prayer */}
        {content.closingPrayer && (
          <section className="mt-10">
            <SectionLabel>Closing prayer</SectionLabel>
            <p className="mt-3 text-[15px] leading-loose text-night-fg/85">
              {content.closingPrayer}
            </p>
          </section>
        )}

        <div className="mt-10">
          <Ornament />
        </div>

        <div className="mt-6 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={handleShare}
            title="Share today's verse and prayer"
            aria-label="Share today's verse and prayer"
            className={iconButton}
          >
            <Share2 className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={handleDownload}
            disabled={busy}
            title="Download today's verse and prayer as an image"
            aria-label="Download today's verse and prayer as an image"
            className={iconButton}
          >
            <Download className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <p role="alert" className="mt-4 text-center text-xs text-destructive">
            {error}
          </p>
        )}

        {payload.mode !== "ramadan" && (
          <section className="mt-10">
            <button
              type="button"
              onClick={() => setShowJourney((v) => !v)}
              aria-expanded={showJourney}
              className="mx-auto flex items-center gap-2 rounded-full border border-accent/40 px-4 py-2 text-[11px] uppercase tracking-[0.24em] text-accent transition hover:bg-accent/10"
            >
              <CalendarDays className="h-4 w-4" />
              Daily Prayer Journey
            </button>
            {showJourney && (
              <div className="mt-6">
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

        <p className="mt-8 flex items-center justify-center gap-2 text-center text-xs tracking-wide text-night-muted">
          <Moon className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
          <Link
            to="/ramadan"
            className="text-accent underline-offset-4 transition hover:underline"
          >
            Open the full Ramadan journey
          </Link>
        </p>
      </article>
    </main>
  );
}