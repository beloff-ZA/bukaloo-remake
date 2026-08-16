import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate, useSearch } from "@tanstack/react-router";
import { CalendarDays, Download, Moon, Share2, Star } from "lucide-react";
import { AudioPlayer } from "@/components/AudioPlayer";
import { DailyJourney } from "@/components/DailyJourney";
import { getToday } from "@/lib/public.functions";
import { rememberQrSlug, track } from "@/lib/analytics";
import { canShareFiles, downloadBlob, renderShareCard } from "@/lib/share-image";

const ARABIC_FONT = '"Amiri", "Noto Naskh Arabic", serif';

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

  useEffect(() => {
    if (qr) rememberQrSlug(qr);
    track("page_view", { key: "today" });
    if (content) track("content_view", { dayNumber: day });
  }, [qr, content, day]);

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
  const pageUrl = typeof window !== "undefined" ? window.location.href : "";

  async function handleShare() {
    setError(null);
    track("share", { key: `today-${content!.id}` });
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
    window.open(
      `https://wa.me/?text=${encodeURIComponent(
        `${shareTitle}\n\n${shareText}${pageUrl ? `\n\n${pageUrl}` : ""}`,
      )}`,
      "_blank",
      "noopener,noreferrer",
    );
  }

  async function handleDownload() {
    setError(null);
    track("download", { key: `today-${content!.id}` });
    setBusy(true);
    try {
      const blob = await renderShareCard({
        title: theme,
        message: content!.reflection ?? "",
        quranArabic: content!.quranArabic ?? "",
        quranMessage: content!.quranTranslation ?? "",
        eyebrow: "Bu-ka · Today's Verse & Prayer",
        footer: "Bu-ka · bu-ka.co.za",
      });
      const file = new File([blob], "bu-ka-today.png", { type: "image/png" });
      if (canShareFiles([file])) {
        await navigator.share({ files: [file], title: shareTitle, text: theme });
      } else {
        downloadBlob(blob, file.name);
      }
    } catch (err) {
      if ((err as Error)?.name !== "AbortError") {
        setError("Could not create the image. Please try again.");
      }
    } finally {
      setBusy(false);
    }
  }

  const iconButton =
    "grid h-12 w-12 place-items-center rounded-full border border-accent/45 bg-accent/10 text-accent transition hover:bg-accent/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50";

  return (
    <main className="bg-night-deep min-h-screen px-4 py-10 sm:py-16">
      <article className="panel-night mx-auto w-full max-w-2xl overflow-hidden rounded-[28px] px-5 py-10 sm:px-10 sm:py-14">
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