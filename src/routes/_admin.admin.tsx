import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { BukaLogo } from "@/components/BukaLogo";
import { QrAccessCard } from "@/components/QrAccessCard";
import {
  getDashboard,
  saveCampaign,
  saveContentItem,
  ensureYearRoundSlot,
  bulkSetContentStatus,
  saveQrCampaign,
} from "@/lib/admin.functions";
import type { AnalyticsRange } from "@/lib/admin.server";
import { addDays } from "@/lib/schedule";

export const Route = createFileRoute("/_admin/admin")({
  head: () => ({
    meta: [
      { title: "Admin dashboard — Bu-ka" },
      { name: "description", content: "Bu-ka content and analytics platform." },
      { property: "og:title", content: "Admin dashboard — Bu-ka" },
      { property: "og:description", content: "Bu-ka content and analytics platform." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminDashboard,
});

type Tab = "overview" | "campaign" | "content" | "yearround";

const TABS: { id: Tab; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "campaign", label: "Ramadan campaign" },
  { id: "content", label: "Content calendar" },
  { id: "yearround", label: "Year-round (archive)" },
];

const RANGES: { id: AnalyticsRange; label: string }[] = [
  { id: "today", label: "Today" },
  { id: "7d", label: "7 days" },
  { id: "30d", label: "30 days" },
];

const input =
  "w-full rounded-lg border border-accent/40 bg-background px-3 py-2 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/30";
const label = "text-[11px] font-medium uppercase tracking-[0.2em] text-foreground/70";
const card = "rounded-2xl border border-accent/30 bg-card p-5 shadow-sm";

function AdminDashboard() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<Tab>("overview");
  const [range, setRange] = useState<AnalyticsRange>("7d");

  const dashboard = useQuery({
    queryKey: ["admin-dashboard", range],
    queryFn: () => getDashboard({ data: { range } }),
    retry: false,
  });

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/admin/login", replace: true });
  }

  if (dashboard.isError) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background px-4">
        <div className={`${card} max-w-md text-center`}>
          <h1 className="text-base font-semibold text-foreground">Access denied</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Your account does not have an active Bu-ka admin, content or analyst profile.
          </p>
          <button onClick={signOut} className="mt-6 text-xs uppercase tracking-[0.2em] text-primary hover:underline">
            Sign out
          </button>
        </div>
      </main>
    );
  }

  const data = dashboard.data;

  return (
    <main className="min-h-screen bg-background">
      <header className="border-b border-accent/30 bg-card">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4">
          <div className="flex items-center gap-3">
            <BukaLogo className="h-10 w-auto max-w-[90px]" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.25em] text-primary/70">
              Admin
            </span>
          </div>
          <div className="flex items-center gap-3 text-xs text-foreground/70">
            {data?.profile && (
              <span className="hidden sm:inline">
                {data.profile.display_name ?? data.profile.email} · {data.profile.role}
              </span>
            )}
            <button
              onClick={signOut}
              className="rounded-full border border-accent/40 px-3 py-1.5 text-primary transition hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
            >
              Sign out
            </button>
          </div>
        </div>
        <nav className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 pb-2">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              aria-current={tab === t.id}
              className={`whitespace-nowrap rounded-full px-4 py-1.5 text-xs transition ${
                tab === t.id
                  ? "bg-primary text-primary-foreground"
                  : "text-foreground/70 hover:bg-primary/5"
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-8">
        {dashboard.isLoading && <p className="text-sm text-muted-foreground">Loading…</p>}

        {data && tab === "overview" && (
          <section>
            <div className="flex flex-wrap items-center gap-2">
              {RANGES.map((r) => (
                <button
                  key={r.id}
                  onClick={() => setRange(r.id)}
                  className={`rounded-full border px-3 py-1.5 text-xs transition ${
                    range === r.id
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-accent/40 text-foreground/70 hover:bg-primary/5"
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-7">
              <Metric label="QR opens" value={data.metrics.qrOpens} />
              <Metric label="Unique visitors (est.)" value={data.metrics.estimatedUniqueVisitors} />
              <Metric label="Content views" value={data.metrics.contentViews} />
              <Metric label="Audio plays" value={data.metrics.audioPlays} />
              <Metric label="Shares" value={data.metrics.shares} />
              <Metric label="Downloads" value={data.metrics.downloads} />
              <Metric label="Unique Ameen" value={data.metrics.uniqueAmeen} />
            </div>

            <p className="mt-4 text-[11px] text-muted-foreground">
              Unique visitor counts are estimated from anonymous device identifiers. No names,
              emails or IP addresses are collected.
            </p>

            <div className={`${card} mt-8`}>
              <h2 className="text-sm font-semibold text-foreground">Current public state</h2>
              <p className="mt-2 text-sm text-foreground/80">
                {data.schedule.phase === "during"
                  ? `Ramadan day ${data.schedule.dayNumber} of ${data.schedule.length}`
                  : data.schedule.phase === "pre"
                    ? "Before Ramadan — year-round experience"
                    : "After Ramadan — year-round experience"}{" "}
                · {data.schedule.today} (Africa/Johannesburg)
              </p>
            </div>

            <div className="mt-6">
              <QrAccessCard active={data.qr.active} slug={data.qr.slug} />
            </div>

            <div className="mt-6">
              <QrCampaigns campaigns={data.qrCampaigns} />
            </div>
          </section>
        )}

        {data && tab === "campaign" && data.campaign && (
          <div className="space-y-6">
            <MoonSightingControl
              campaign={data.campaign}
              schedule={data.schedule}
              isAdmin={data.profile.role === "admin"}
              clipsReady={data.days.filter((d) => d.youtube_url).length}
            />
            {data.profile.role === "admin" && (
              <CampaignControl campaign={data.campaign} scheduleLabel={data.schedule} />
            )}
          </div>
        )}

        {data && tab === "content" && <ContentCalendar days={data.days} />}

        {data && tab === "yearround" && (
          <YearRound
            items={data.yearRound}
            ameenByContent={data.ameenByContent}
            activeDailyId={data.activeDailyId}
            counts={data.yearRoundCounts}
            todayKey={data.todayKey}
            usingFallback={data.usingFallback}
          />
        )}
      </div>
    </main>
  );
}

function Metric({ label: name, value }: { label: string; value: number }) {
  return (
    <div className={card}>
      <p className="text-[10px] uppercase tracking-[0.18em] text-foreground/60">{name}</p>
      <p className="mt-2 font-display text-2xl text-primary">{value.toLocaleString()}</p>
    </div>
  );
}

type Dashboard = Awaited<ReturnType<typeof getDashboard>>;

function formatLongDate(iso: string) {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-ZA", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

function MoonSightingControl({
  campaign,
  schedule,
  isAdmin,
  clipsReady,
}: {
  campaign: NonNullable<Dashboard["campaign"]>;
  schedule: Dashboard["schedule"];
  isAdmin: boolean;
  clipsReady: number;
}) {
  const queryClient = useQueryClient();
  const [startDate, setStartDate] = useState("");
  const [length, setLength] = useState<number>(campaign.ramadan_length ?? 30);
  const [confirming, setConfirming] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const activated = Boolean(campaign.actual_start_date);

  const mutation = useMutation({
    mutationFn: () =>
      saveCampaign({
        data: {
          id: campaign.id,
          expected_start_date: campaign.expected_start_date,
          actual_start_date: startDate,
          actual_end_date: null,
          end_confirmed: false,
          ramadan_length: length,
        },
      }),
    onSuccess: (result) => {
      setFeedback(result.message);
      setConfirming(false);
      if (result.ok) void queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
    },
  });

  const status = !activated
    ? "Not activated — Ramadan is in the pre-start state"
    : schedule.phase === "pre"
      ? "Activated — waiting for midnight (Day 1 not yet live)"
      : schedule.phase === "during"
        ? `Day ${schedule.dayNumber} of ${schedule.length} live`
        : "Ramadan complete";

  return (
    <section className={`${card} max-w-2xl`} aria-label="Moon sighted — activate Ramadan schedule">
      <h2 className="text-sm font-semibold text-foreground">
        Moon sighted — activate Ramadan schedule
      </h2>
      <p className="mt-1 text-xs text-muted-foreground">
        Timezone: <strong>Africa/Johannesburg</strong>. If the moon is sighted on the evening
        before, choose the following calendar date as Day 1.
      </p>

      <div className="mt-5 space-y-1 rounded-lg bg-primary/5 px-3 py-3 text-sm text-foreground/85">
        <p>
          Status: <strong data-testid="schedule-status">{status}</strong>
        </p>
        {activated && campaign.actual_start_date && (
          <p>
            Selected Day 1: <strong>{formatLongDate(campaign.actual_start_date)}</strong> ·
            final day {schedule.endDate ? formatLongDate(schedule.endDate) : "—"}
          </p>
        )}
        {campaign.schedule_activated_at && (
          <p className="text-xs text-foreground/70">
            Activated by {campaign.schedule_activated_by_email ?? "unknown"} on{" "}
            {new Date(campaign.schedule_activated_at).toLocaleString("en-ZA", {
              timeZone: "Africa/Johannesburg",
            })}{" "}
            (SAST)
          </p>
        )}
        {campaign.expected_start_date && !activated && (
          <p className="text-xs text-foreground/70">
            Expected (non-binding): {formatLongDate(campaign.expected_start_date)}
          </p>
        )}
        <p>
          Clip readiness: <strong data-testid="clip-readiness">{clipsReady} of 30</strong> clips
          linked
        </p>
      </div>

      {!isAdmin ? (
        <p className="mt-5 text-xs text-muted-foreground">
          Only active administrators can activate or change the Ramadan schedule.
        </p>
      ) : (
        <>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <Field label="First fasting calendar date (required)">
              <input
                type="date"
                required
                aria-label="First fasting calendar date"
                className={input}
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  setConfirming(false);
                }}
              />
            </Field>
            <Field label="Ramadan length">
              <select
                className={input}
                value={length}
                onChange={(e) => setLength(Number(e.target.value))}
              >
                <option value={29}>29 days</option>
                <option value={30}>30 days</option>
              </select>
            </Field>
          </div>

          {startDate && (
            <div className="mt-5 rounded-lg border border-accent/30 px-3 py-3 text-sm text-foreground/85">
              <p>
                Day 1 will go live at <strong>00:00 Africa/Johannesburg</strong> on{" "}
                <strong>{formatLongDate(startDate)}</strong>.
              </p>
              <ul className="mt-2 space-y-0.5 text-xs">
                <li>Day 1 — {formatLongDate(startDate)}</li>
                <li>Day 2 — {formatLongDate(addDays(startDate, 1))}</li>
                <li>
                  Day {length} (final) — {formatLongDate(addDays(startDate, length - 1))}
                </li>
              </ul>
            </div>
          )}

          {feedback && (
            <p role="status" className="mt-4 text-xs text-foreground/80">
              {feedback}
            </p>
          )}

          {!confirming ? (
            <button
              disabled={!startDate}
              onClick={() => setConfirming(true)}
              className="mt-6 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
            >
              {activated ? "Change Day 1 date…" : "Moon sighted — activate schedule…"}
            </button>
          ) : (
            <div className="mt-6 rounded-lg border border-primary/40 p-3">
              <p className="text-sm text-foreground">
                Confirm: start Ramadan with Day 1 on {formatLongDate(startDate)} ({length} days)?
                This changes the live public schedule.
              </p>
              <div className="mt-3 flex gap-2">
                <button
                  onClick={() => mutation.mutate()}
                  disabled={mutation.isPending}
                  className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-60"
                >
                  {mutation.isPending ? "Activating…" : "Yes, activate"}
                </button>
                <button
                  onClick={() => setConfirming(false)}
                  className="rounded-lg border border-accent/40 px-4 py-2 text-sm"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}

function CampaignControl({
  campaign,
  scheduleLabel,
}: {
  campaign: NonNullable<Dashboard["campaign"]>;
  scheduleLabel: Dashboard["schedule"];
}) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({
    expected_start_date: campaign.expected_start_date ?? "",
    actual_start_date: campaign.actual_start_date ?? "",
    actual_end_date: campaign.actual_end_date ?? "",
    end_confirmed: campaign.end_confirmed,
    ramadan_length: campaign.ramadan_length ?? 30,
  });
  const [feedback, setFeedback] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: () =>
      saveCampaign({
        data: {
          id: campaign.id,
          expected_start_date: form.expected_start_date || null,
          actual_start_date: form.actual_start_date || null,
          actual_end_date: form.actual_end_date || null,
          end_confirmed: form.end_confirmed,
          ramadan_length: Number(form.ramadan_length),
        },
      }),
    onSuccess: (result) => {
      setFeedback(result.message);
      if (result.ok) void queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
    },
  });

  return (
    <section className={`${card} max-w-2xl`}>
      <h2 className="text-sm font-semibold text-foreground">Ramadan campaign control</h2>
      <p className="mt-1 text-xs text-muted-foreground">
        Times are evaluated in {campaign.timezone}.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Field label="Expected start date">
          <input
            type="date"
            className={input}
            value={form.expected_start_date}
            onChange={(e) => setForm({ ...form, expected_start_date: e.target.value })}
          />
        </Field>
        <Field label="Actual confirmed start">
          <input
            type="date"
            className={input}
            value={form.actual_start_date}
            onChange={(e) => setForm({ ...form, actual_start_date: e.target.value })}
          />
        </Field>
        <Field label="Actual end date">
          <input
            type="date"
            className={input}
            value={form.actual_end_date}
            onChange={(e) => setForm({ ...form, actual_end_date: e.target.value })}
          />
        </Field>
        <Field label="Ramadan length">
          <select
            className={input}
            value={form.ramadan_length}
            onChange={(e) => setForm({ ...form, ramadan_length: Number(e.target.value) })}
          >
            <option value={29}>29 days</option>
            <option value={30}>30 days</option>
          </select>
        </Field>
      </div>

      <label className="mt-5 flex items-center gap-2 text-sm text-foreground/80">
        <input
          type="checkbox"
          checked={form.end_confirmed}
          onChange={(e) => setForm({ ...form, end_confirmed: e.target.checked })}
        />
        End of Ramadan confirmed
      </label>

      <p className="mt-5 rounded-lg bg-primary/5 px-3 py-2 text-xs text-foreground/80">
        Current calculated public state:{" "}
        <strong>
          {scheduleLabel.phase === "during"
            ? `Day ${scheduleLabel.dayNumber} of ${scheduleLabel.length}`
            : scheduleLabel.phase}
        </strong>{" "}
        on {scheduleLabel.today}
      </p>

      {feedback && (
        <p role="status" className="mt-4 text-xs text-foreground/80">
          {feedback}
        </p>
      )}

      <button
        onClick={() => mutation.mutate()}
        disabled={mutation.isPending}
        className="mt-6 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition hover:opacity-90 disabled:opacity-60"
      >
        {mutation.isPending ? "Saving…" : "Save schedule"}
      </button>
    </section>
  );
}

function Field({ label: name, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <span className={label}>{name}</span>
      {children}
    </div>
  );
}

function ContentCalendar({ days }: { days: Dashboard["days"] }) {
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <section>
      <h2 className="text-sm font-semibold text-foreground">
        Ramadan content calendar ({days.length} days)
      </h2>
      <p className="mt-1 text-xs text-muted-foreground">
        Admin preview shows every day, including future days. This does not unlock them publicly.
      </p>
      <p className="mt-2 rounded-xl border border-accent/30 bg-accent/5 px-3 py-2 text-xs text-muted-foreground">
        Prototype test set: Days 1, 3, 27 and 30 use client-verified box-flap copy. Days 1 and 3 are
        voice flow ready with approved clips pending. Days 27 and 30 are content test only, audio
        pending. All other days await client-reviewed alignment.
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-accent/30 bg-accent/5 px-3 py-2">
        <span className="text-xs text-muted-foreground">Demo preview (does not change the live schedule):</span>
        <select
          className="rounded-lg border border-accent/40 bg-card px-2 py-1 text-xs text-foreground"
          defaultValue=""
          onChange={(e) => {
            const day = Number(e.target.value);
            if (day >= 1) {
              window.open(`/ramadan?day=${day}&demo=1`, "_blank", "noopener");
            }
          }}
        >
          <option value="" disabled>
            Preview a day…
          </option>
          {days.map((d) => (
            <option key={d.id} value={d.day_number ?? 0}>
              Day {d.day_number} — {d.title}
              {d.youtube_url ? " · clip set" : " · clip pending"}
            </option>
          ))}
        </select>
      </div>
      <div className="mt-5 space-y-2">
        {days.map((day) => (
          <div key={day.id} className="rounded-2xl border border-accent/30 bg-card">
            <button
              onClick={() => setOpenId(openId === day.id ? null : day.id)}
              className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
            >
              <span className="min-w-0 text-sm text-foreground">
                <span className="text-primary/70">Day {day.day_number}</span> · {day.title}
                <PrototypeTag item={day} />
              </span>
              <StatusBadge status={day.status} />
            </button>
            {openId === day.id && <ContentEditor item={day} />}
          </div>
        ))}
      </div>
    </section>
  );
}

/** Marks the current client-verified prototype test set and its audio readiness. */
function PrototypeTag({ item }: { item: Dashboard["days"][number] }) {
  const day = item.day_number;
  if (day !== 1 && day !== 3 && day !== 27 && day !== 30) return null;
  return (
    <span className="ml-2 inline-block rounded-full border border-accent/50 bg-accent/10 px-2 py-0.5 text-[10px] uppercase tracking-[0.12em] text-foreground/80">
      {day === 1 || day === 3
        ? "Prototype · Voice flow ready · approved clip pending"
        : "Prototype · Content test only · audio pending"}
    </span>
  );
}

function StatusBadge({ status }: { status: string }) {
  return (
    <span className="rounded-full border border-accent/40 px-2.5 py-0.5 text-[10px] uppercase tracking-[0.15em] text-foreground/70">
      {status}
    </span>
  );
}

function ContentEditor({ item }: { item: Dashboard["days"][number] }) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({
    reflection: item.reflection ?? "",
    guided_opening: item.guided_opening ?? "",
    closing_prayer: item.closing_prayer ?? "",
    flap_message: item.flap_message ?? "",
    image_url: item.image_url ?? "",
    youtube_url: item.youtube_url ?? "",
    audio_enabled: item.audio_enabled,
    status: item.status,
  });
  const [quranUnlocked, setQuranUnlocked] = useState(false);
  const [quran, setQuran] = useState({
    quran_arabic: item.quran_arabic ?? "",
    quran_translation: item.quran_translation ?? "",
    quran_reference: item.quran_reference ?? "",
  });
  const [feedback, setFeedback] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: () =>
      saveContentItem({
        data: {
          id: item.id,
          reflection: form.reflection,
          guided_opening: form.guided_opening || null,
          closing_prayer: form.closing_prayer || null,
          flap_message: form.flap_message || null,
          image_url: form.image_url || null,
          youtube_url: form.youtube_url || null,
          audio_enabled: form.audio_enabled,
          status: form.status,
          ...(quranUnlocked
            ? { ...quran, confirmQuranEdit: true }
            : {}),
        },
      }),
    onSuccess: (result) => {
      setFeedback(result.message);
      if (result.ok) void queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
    },
  });

  return (
    <div className="space-y-4 border-t border-accent/25 px-4 py-5">
      <Field label="Box flap message (short door copy)">
        <input
          className={input}
          placeholder="Pending client-reviewed copy"
          value={form.flap_message}
          onChange={(e) => setForm({ ...form, flap_message: e.target.value })}
        />
      </Field>
      <Field label="Reflection">
        <textarea
          rows={4}
          className={input}
          value={form.reflection}
          onChange={(e) => setForm({ ...form, reflection: e.target.value })}
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Guided opening">
          <textarea
            rows={2}
            className={input}
            value={form.guided_opening}
            onChange={(e) => setForm({ ...form, guided_opening: e.target.value })}
          />
        </Field>
        <Field label="Closing dua">
          <textarea
            rows={2}
            className={input}
            value={form.closing_prayer}
            onChange={(e) => setForm({ ...form, closing_prayer: e.target.value })}
          />
        </Field>
        <Field label="Image URL">
          <input
            className={input}
            value={form.image_url}
            onChange={(e) => setForm({ ...form, image_url: e.target.value })}
          />
        </Field>
        <Field label="YouTube clip URL (watch, Shorts or youtu.be)">
          <input
            className={input}
            placeholder="Clip link pending"
            value={form.youtube_url}
            onChange={(e) => setForm({ ...form, youtube_url: e.target.value })}
          />
        </Field>
        <Field label="Status">
          <select
            className={input}
            value={form.status}
            onChange={(e) =>
              setForm({ ...form, status: e.target.value as typeof form.status })
            }
          >
            <option value="draft">Draft</option>
            <option value="review">Review</option>
            <option value="approved">Approved</option>
            <option value="published">Published</option>
          </select>
        </Field>
      </div>

      <label className="flex items-center gap-2 text-sm text-foreground/80">
        <input
          type="checkbox"
          checked={form.audio_enabled}
          onChange={(e) => setForm({ ...form, audio_enabled: e.target.checked })}
        />
        Audio enabled
      </label>

      <div className="rounded-xl border border-accent/40 bg-primary/5 p-4">
        <p className="text-[11px] uppercase tracking-[0.2em] text-foreground/70">Quran text</p>
        <p dir="rtl" lang="ar" className="mt-3 text-lg leading-loose text-primary" style={{ fontFamily: "Amiri, serif" }}>
          {quran.quran_arabic}
        </p>
        <p className="mt-2 text-sm text-foreground/80">{quran.quran_translation}</p>
        <p className="mt-1 text-xs text-muted-foreground">{quran.quran_reference}</p>

        {!quranUnlocked ? (
          <button
            onClick={() => {
              if (
                window.confirm(
                  "Quran text is sacred content. Editing it requires religious verification before publishing. Continue?",
                )
              ) {
                setQuranUnlocked(true);
              }
            }}
            className="mt-4 rounded-full border border-accent/50 px-3 py-1.5 text-xs text-primary transition hover:bg-primary/10"
          >
            Enable Quran editing
          </button>
        ) : (
          <div className="mt-4 space-y-3">
            <p className="text-xs text-destructive">
              Warning: changes to Quran text must be verified before publishing.
            </p>
            <textarea
              rows={2}
              dir="rtl"
              className={input}
              value={quran.quran_arabic}
              onChange={(e) => setQuran({ ...quran, quran_arabic: e.target.value })}
            />
            <textarea
              rows={2}
              className={input}
              value={quran.quran_translation}
              onChange={(e) => setQuran({ ...quran, quran_translation: e.target.value })}
            />
            <input
              className={input}
              value={quran.quran_reference}
              onChange={(e) => setQuran({ ...quran, quran_reference: e.target.value })}
            />
          </div>
        )}
      </div>

      {feedback && <p role="status" className="text-xs text-foreground/80">{feedback}</p>}

      <button
        onClick={() => mutation.mutate()}
        disabled={mutation.isPending}
        className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:opacity-90 disabled:opacity-60"
      >
        {mutation.isPending ? "Saving…" : "Save day"}
      </button>
    </div>
  );
}

function YearRound({
  items,
  ameenByContent,
  activeDailyId,
  counts,
  todayKey,
  usingFallback,
}: {
  items: Dashboard["yearRound"];
  ameenByContent: Dashboard["ameenByContent"];
  activeDailyId: string | null;
  counts: Dashboard["yearRoundCounts"];
  todayKey: string;
  usingFallback: boolean;
}) {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<
    | "all"
    | "missing"
    | "draft"
    | "review"
    | "approved"
    | "published"
    | "needs_quran_source"
    | "needs_religious_review"
  >("all");
  const [query, setQuery] = useState("");
  const [date, setDate] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [bulkStatus, setBulkStatus] = useState<"review" | "approved" | "published">("approved");
  const [bulkMessage, setBulkMessage] = useState<string | null>(null);

  const create = useMutation({
    mutationFn: () => ensureYearRoundSlot({ data: { calendarKey: date } }),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] }),
  });

  const filtered = items.filter((i) => {
    const q = query.trim().toLowerCase();
    if (q && !`${i.calendar_key ?? ""} ${i.title ?? ""}`.toLowerCase().includes(q)) return false;
    if (filter === "all") return true;
    if (filter === "missing") return !i.title;
    if (filter === "needs_quran_source") return Boolean(i.needs_quran_source);
    if (filter === "needs_religious_review") return Boolean(i.needs_religious_review);
    return i.status === filter;
  });

  const bulk = useMutation({
    mutationFn: () =>
      bulkSetContentStatus({
        data: { ids: filtered.map((i) => i.id), status: bulkStatus, confirm: true },
      }),
    onSuccess: (result) => {
      setBulkMessage(result.message);
      void queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
    },
  });

  function exportCsv() {
    const header = [
      "calendar_key",
      "title",
      "status",
      "quran_reference",
      "quran_source",
      "needs_quran_source",
      "needs_religious_review",
      "reflection",
      "guided_opening",
      "closing_prayer",
    ];
    const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const rows = filtered.map((i) =>
      [
        i.calendar_key,
        i.title,
        i.status,
        i.quran_reference,
        i.quran_source,
        i.needs_quran_source,
        i.needs_religious_review,
        i.reflection,
        i.guided_opening,
        i.closing_prayer,
      ]
        .map(esc)
        .join(","),
    );
    const blob = new Blob([[header.join(","), ...rows].join("\n")], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "bu-ka-daily-content-review.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  const months = MONTH_NAMES.map((name, index) => ({
    name,
    key: String(index + 1).padStart(2, "0"),
    entries: filtered.filter((i) => (i.calendar_key ?? "").startsWith(String(index + 1).padStart(2, "0") + "-")),
  })).filter((m) => m.entries.length > 0);

  return (
    <section>
      <h2 className="text-sm font-semibold text-foreground">Year-round daily content</h2>
      <p className="mt-1 text-xs text-muted-foreground">
        365 calendar slots. Reflections, guided openings and closing duas are Bu-ka editorial
        drafts — not Quran or hadith. Quran text and translations come from the recorded source and
        must be verified before anything is approved for the public page.
      </p>

      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-6">
        {(
          [
            ["Total", counts.total],
            ["Missing", counts.missing],
            ["Draft", counts.draft],
            ["Review", counts.review],
            ["Approved", counts.approved],
            ["Published", counts.published],
          ] as const
        ).map(([label, value]) => (
          <div key={label} className="rounded-xl border border-accent/30 bg-card px-3 py-2">
            <p className="text-[10px] uppercase tracking-[0.15em] text-foreground/60">{label}</p>
            <p className="mt-1 font-display text-lg text-primary">{value}</p>
          </div>
        ))}
      </div>

      {usingFallback && (
        <p className="mt-4 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-2 text-xs text-foreground/80">
          Today ({todayKey}) has no approved entry — the public page is showing fallback content.
        </p>
      )}

      <div className="mt-5 flex flex-wrap items-end gap-3">
        <Field label="Create a slot for">
          <input type="date" className={input} value={date} onChange={(e) => setDate(e.target.value)} />
        </Field>
        <button
          onClick={() => create.mutate()}
          disabled={!date || create.isPending}
          className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:opacity-90 disabled:opacity-60"
        >
          Add draft slot
        </button>
        <Field label="Search">
          <input
            className={input}
            placeholder="03-21 or theme"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </Field>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {(
          [
            "all",
            "missing",
            "draft",
            "review",
            "approved",
            "published",
            "needs_quran_source",
            "needs_religious_review",
          ] as const
        ).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-full border px-3 py-1.5 text-xs capitalize transition ${
              filter === f
                ? "border-primary bg-primary/10 text-primary"
                : "border-accent/40 text-foreground/70 hover:bg-primary/5"
            }`}
          >
            {f.replace(/_/g, " ")}
          </button>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl border border-accent/30 bg-card px-4 py-3">
        <p className="text-xs text-muted-foreground">
          {filtered.length} entries in view
        </p>
        <button
          onClick={exportCsv}
          className="rounded-lg border border-accent/40 px-3 py-1.5 text-xs text-foreground/80 transition hover:bg-primary/5"
        >
          Export CSV for review
        </button>
        <select
          className={input}
          value={bulkStatus}
          onChange={(e) => setBulkStatus(e.target.value as typeof bulkStatus)}
        >
          <option value="review">review</option>
          <option value="approved">approved</option>
          <option value="published">published</option>
        </select>
        <button
          onClick={() => {
            if (
              window.confirm(
                `Set ${filtered.length} entries in this view to "${bulkStatus}"? Approved or published entries become publicly visible.`,
              )
            ) {
              bulk.mutate();
            }
          }}
          disabled={!filtered.length || bulk.isPending}
          className="rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground transition hover:opacity-90 disabled:opacity-60"
        >
          Apply to view
        </button>
        {bulkMessage && <p className="text-xs text-primary">{bulkMessage}</p>}
      </div>

      {months.length === 0 ? (
        <p className="mt-6 text-sm text-muted-foreground">No slots match this filter.</p>
      ) : (
        months.map((month) => (
          <div key={month.key} className="mt-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary/70">
              {month.name} · {month.entries.length}
            </p>
            <ul className="mt-3 space-y-2">
          {month.entries.map((i) => (
            <li key={i.id} className="rounded-2xl border border-accent/30 bg-card">
              <button
                onClick={() => setOpenId(openId === i.id ? null : i.id)}
                className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
              >
                <span className="text-sm text-foreground">
                  <span className="text-primary/70">{i.calendar_key}</span> ·{" "}
                  {i.title || <em className="text-muted-foreground">Empty draft</em>}
                </span>
                <span className="flex shrink-0 items-center gap-2">
                  {i.calendar_key === todayKey && (
                    <span className="rounded-full bg-accent/20 px-2.5 py-0.5 text-[10px] uppercase tracking-[0.15em] text-primary">
                      Today
                    </span>
                  )}
                  {i.id === activeDailyId && (
                    <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[10px] uppercase tracking-[0.15em] text-primary">
                      {usingFallback ? "Serving as fallback" : "Active today"}
                    </span>
                  )}
                  {i.needs_religious_review && (
                    <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[10px] uppercase tracking-[0.15em] text-amber-600">
                      Review
                    </span>
                  )}
                  {i.needs_quran_source && (
                    <span className="rounded-full bg-destructive/15 px-2.5 py-0.5 text-[10px] uppercase tracking-[0.15em] text-destructive">
                      No source
                    </span>
                  )}
                  {(ameenByContent[i.id] ?? 0) > 0 && (
                    <span className="rounded-full bg-accent/15 px-2.5 py-0.5 text-[10px] uppercase tracking-[0.15em] text-primary">
                      {ameenByContent[i.id]} Ameen
                    </span>
                  )}
                  <StatusBadge status={i.status} />
                </span>
              </button>
              {openId === i.id && <ContentEditor item={i} />}
            </li>
          ))}
            </ul>
          </div>
        ))
      )}
    </section>
  );
}

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
type QrCampaignRow = Dashboard["qrCampaigns"][number];

function QrCampaigns({ campaigns }: { campaigns: QrCampaignRow[] }) {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<QrCampaignRow | "new" | null>(null);
  const [message, setMessage] = useState("");

  const blank = {
    slug: "",
    name: "",
    active: true,
    source: "",
    product: "",
    retailer: "",
    batch: "",
    destination_path: "/ramadan?day=1",
    is_primary: false,
  };
  const current = editing && editing !== "new" ? editing : null;
  const [form, setForm] = useState(blank);

  function open(next: QrCampaignRow | "new") {
    setMessage("");
    setEditing(next);
    setForm(
      next === "new"
        ? blank
        : {
            slug: next.slug,
            name: next.name,
            active: next.active,
            source: next.source ?? "",
            product: next.product ?? "",
            retailer: next.retailer ?? "",
            batch: next.batch ?? "",
            destination_path: next.destination_path,
            is_primary: next.is_primary,
          },
    );
  }

  const save = useMutation({
    mutationFn: () =>
      saveQrCampaign({
        data: {
          ...(current ? { id: current.id } : {}),
          slug: form.slug,
          name: form.name,
          active: form.active,
          source: form.source || null,
          product: form.product || null,
          retailer: form.retailer || null,
          batch: form.batch || null,
          destination_path: form.destination_path,
          is_primary: form.is_primary,
        },
      }),
    onSuccess: (res) => {
      setMessage(res.message);
      if (res.ok) {
        setEditing(null);
        void queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
      }
    },
  });

  const slugChanged = Boolean(current && current.slug !== form.slug.trim().toLowerCase());

  return (
    <div className={card}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-sm font-semibold text-foreground">QR campaigns</h2>
        <button
          type="button"
          onClick={() => open("new")}
          className="rounded-full border border-primary px-3 py-1.5 text-xs text-primary transition hover:bg-primary/10"
        >
          New campaign
        </button>
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-xs">
          <thead className="text-[10px] uppercase tracking-[0.16em] text-foreground/60">
            <tr>
              <th className="py-2 pr-3">Slug</th>
              <th className="py-2 pr-3">Status</th>
              <th className="py-2 pr-3">Source</th>
              <th className="py-2 pr-3">Product</th>
              <th className="py-2 pr-3">Retailer</th>
              <th className="py-2 pr-3">Batch</th>
              <th className="py-2 pr-3 text-right">Scans</th>
              <th className="py-2" />
            </tr>
          </thead>
          <tbody className="text-foreground/85">
            {campaigns.map((q) => (
              <tr key={q.id} className="border-t border-accent/20">
                <td className="py-2 pr-3">
                  <span className="font-medium">/q/{q.slug}</span>
                  {q.is_primary && (
                    <span className="ml-2 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] text-primary">
                      Primary
                    </span>
                  )}
                </td>
                <td className="py-2 pr-3">{q.active ? "Active" : "Inactive"}</td>
                <td className="py-2 pr-3">{q.source ?? "—"}</td>
                <td className="py-2 pr-3">{q.product ?? "—"}</td>
                <td className="py-2 pr-3">{q.retailer ?? "—"}</td>
                <td className="py-2 pr-3">{q.batch ?? "—"}</td>
                <td className="py-2 pr-3 text-right tabular-nums">{q.scans}</td>
                <td className="py-2 text-right">
                  <button
                    type="button"
                    onClick={() => open(q)}
                    className="text-primary underline-offset-4 hover:underline"
                  >
                    Edit
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <div className="mt-5 rounded-xl border border-accent/30 p-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <p className={label}>Slug</p>
              <input
                className={input}
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                placeholder="ramadan-day-1"
              />
            </div>
            <div>
              <p className={label}>Name</p>
              <input
                className={input}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div>
              <p className={label}>Destination path</p>
              <input
                className={input}
                value={form.destination_path}
                onChange={(e) => setForm({ ...form, destination_path: e.target.value })}
              />
            </div>
            <div>
              <p className={label}>Source</p>
              <input
                className={input}
                value={form.source}
                onChange={(e) => setForm({ ...form, source: e.target.value })}
              />
            </div>
            <div>
              <p className={label}>Product</p>
              <input
                className={input}
                value={form.product}
                onChange={(e) => setForm({ ...form, product: e.target.value })}
              />
            </div>
            <div>
              <p className={label}>Retailer</p>
              <input
                className={input}
                value={form.retailer}
                onChange={(e) => setForm({ ...form, retailer: e.target.value })}
              />
            </div>
            <div>
              <p className={label}>Batch</p>
              <input
                className={input}
                value={form.batch}
                onChange={(e) => setForm({ ...form, batch: e.target.value })}
              />
            </div>
          </div>

          <div className="mt-3 flex flex-wrap gap-4 text-xs text-foreground/80">
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.active}
                onChange={(e) => setForm({ ...form, active: e.target.checked })}
              />
              Active
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.is_primary}
                onChange={(e) => setForm({ ...form, is_primary: e.target.checked })}
              />
              Primary printed code
            </label>
          </div>

          {slugChanged && (
            <p className="mt-3 rounded-lg bg-destructive/10 px-3 py-2 text-[11px] text-destructive">
              Changing a printed QR slug can break existing printed codes. The old slug
              /q/{current?.slug} will be kept automatically as a legacy alias.
            </p>
          )}

          {message && <p className="mt-3 text-xs text-foreground/80">{message}</p>}

          <div className="mt-4 flex gap-2">
            <button
              type="button"
              disabled={save.isPending}
              onClick={() => save.mutate()}
              className="rounded-full bg-primary px-4 py-2 text-xs text-primary-foreground transition hover:opacity-90 disabled:opacity-60"
            >
              {save.isPending ? "Saving…" : "Save campaign"}
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-full border border-accent/40 px-4 py-2 text-xs text-foreground/80"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
