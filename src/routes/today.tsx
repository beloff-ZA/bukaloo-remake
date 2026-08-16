import { useEffect } from "react";
import { createFileRoute, Link, useSearch } from "@tanstack/react-router";
import { getToday } from "@/lib/public.functions";
import { rememberQrSlug, track } from "@/lib/analytics";

export const Route = createFileRoute("/today")({
  validateSearch: (search: Record<string, unknown>) => ({
    qr: typeof search["qr"] === "string" ? search["qr"].slice(0, 64) : undefined,
  }),
  loader: () => getToday(),
  head: () => ({
    meta: [
      { title: "Today's reflection — Bu-ka" },
      {
        name: "description",
        content:
          "A daily Bu-ka reflection and Quran reading, unlocked one day at a time through the Ramadan journey.",
      },
      { property: "og:title", content: "Today's reflection — Bu-ka" },
      {
        property: "og:description",
        content: "A daily Bu-ka reflection and Quran reading.",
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
  const day = payload.content?.dayNumber ?? null;

  useEffect(() => {
    if (qr) rememberQrSlug(qr);
    track("page_view", { key: "today" });
    if (payload.content) track("content_view", { dayNumber: day });
  }, [qr, payload.content, day]);

  return (
    <main className="min-h-screen bg-[var(--night-panel,theme(colors.background))] bg-background px-4 py-16">
      <div className="mx-auto w-full max-w-2xl rounded-3xl border border-accent/30 bg-card px-6 py-12 shadow-[0_30px_80px_-30px_rgba(60,30,80,0.25)] sm:px-10">
        <p className="text-center text-[11px] font-semibold uppercase tracking-[0.3em] text-primary/70">
          Bu-ka · Today
        </p>

        {payload.content ? (
          <article className="mt-8">
            <h1 className="text-center font-display text-3xl text-primary">
              {payload.mode === "ramadan" && day ? `Day ${day} · ` : ""}
              {payload.content.title || "Today's reflection"}
            </h1>

            {payload.content.reflection && (
              <p className="mt-6 text-justify hyphens-auto text-sm leading-loose text-foreground/80">
                {payload.content.reflection}
              </p>
            )}

            {payload.content.quranArabic && (
              <p
                dir="rtl"
                lang="ar"
                className="mt-10 text-center text-2xl leading-[2.2] text-primary"
                style={{ fontFamily: "Amiri, serif" }}
              >
                {payload.content.quranArabic}
              </p>
            )}
            {payload.content.quranTranslation && (
              <p className="mt-4 text-center text-sm leading-relaxed text-foreground/75">
                {payload.content.quranTranslation}
              </p>
            )}
          </article>
        ) : (
          <div className="mt-10 text-center">
            <h1 className="font-display text-2xl text-primary">
              Today's reflection is being prepared
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-foreground/70">
              Please check back shortly — a new reading is on its way.
            </p>
          </div>
        )}

        <div aria-hidden className="mx-auto mt-10 h-px w-16 bg-accent/60" />

        <p className="mt-8 text-center text-xs tracking-wide text-foreground/60">
          <Link
            to="/ramadan"
            search={{ phase: "during" }}
            className="text-primary underline-offset-4 transition hover:underline"
          >
            Open the full Ramadan journey
          </Link>
        </p>
      </div>
    </main>
  );
}