import { resolveSchedule, CAMPAIGN_TIMEZONE } from "./schedule";
import type { ResolvedSchedule } from "./schedule";
import { getAdminClient } from "./analytics.server";

export interface PublicContent {
  id: string;
  dayNumber: number | null;
  calendarKey: string | null;
  title: string;
  reflection: string | null;
  quranArabic: string | null;
  quranTranslation: string | null;
  quranReference: string | null;
  extraVerses: { arabic: string; english: string }[];
  guidedOpening: string | null;
  closingPrayer: string | null;
  imageUrl: string | null;
  audioEnabled: boolean;
}

export interface TodayPayload {
  mode: "ramadan" | "year_round" | "preparing";
  schedule: ResolvedSchedule;
  todayLabel: string;
  content: PublicContent | null;
  /** Calendar key (MM-DD) actually being displayed. */
  displayKey: string;
  /** Full label for the displayed date. */
  displayLabel: string;
  /** Day number within the 365-day journey for the displayed date. */
  dayOfYear: number;
  totalDays: number;
  /** True when no approved entry exists for the displayed date. */
  isFallback: boolean;
}

function toPublic(row: Record<string, unknown>): PublicContent {
  const extra = Array.isArray(row["extra_verses"])
    ? (row["extra_verses"] as { arabic: string; english: string }[])
    : [];
  return {
    id: String(row["id"]),
    dayNumber: (row["day_number"] as number | null) ?? null,
    calendarKey: (row["calendar_key"] as string | null) ?? null,
    title: String(row["title"] ?? ""),
    reflection: (row["reflection"] as string | null) ?? null,
    quranArabic: (row["quran_arabic"] as string | null) ?? null,
    quranTranslation: (row["quran_translation"] as string | null) ?? null,
    quranReference: (row["quran_reference"] as string | null) ?? null,
    extraVerses: extra,
    guidedOpening: (row["guided_opening"] as string | null) ?? null,
    closingPrayer: (row["closing_prayer"] as string | null) ?? null,
    imageUrl: (row["image_url"] as string | null) ?? null,
    audioEnabled: Boolean(row["audio_enabled"]),
  };
}

const PUBLIC_COLUMNS =
  "id, day_number, calendar_key, title, reflection, quran_arabic, quran_translation, quran_reference, extra_verses, guided_opening, closing_prayer, image_url, audio_enabled";

/** Long-form date in the campaign timezone, e.g. "Sunday, 16 August 2026". */
export function formatLongDate(
  isoDate: string,
  timezone: string = CAMPAIGN_TIMEZONE,
): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: timezone,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(Date.UTC(y ?? 1970, (m ?? 1) - 1, d ?? 1, 12)));
}

/** The month/day key ("MM-DD") used for evergreen year-round entries. */
export function calendarKeyFor(isoDate: string): string {
  return isoDate.slice(5);
}

const MONTH_DAYS = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

export function isValidCalendarKey(key: string): boolean {
  if (!/^\d{2}-\d{2}$/.test(key)) return false;
  const month = Number(key.slice(0, 2));
  const day = Number(key.slice(3));
  if (month < 1 || month > 12 || day < 1) return false;
  return day <= (MONTH_DAYS[month - 1] ?? 0);
}

/** 1-based position of a month/day key in the 365-day journey (02-29 shares 02-28). */
export function dayOfYearFor(key: string): number {
  const month = Number(key.slice(0, 2));
  const day = Math.min(Number(key.slice(3)), month === 2 ? 28 : MONTH_DAYS[month - 1]!);
  let total = 0;
  for (let m = 0; m < month - 1; m += 1) total += m === 1 ? 28 : MONTH_DAYS[m]!;
  return total + day;
}

export const YEAR_JOURNEY_DAYS = 365;

export async function getTodayPayload(requestedKey?: string): Promise<TodayPayload> {
  const supabaseAdmin = await getAdminClient();

  const { data: campaign } = await supabaseAdmin
    .from("campaigns")
    .select(
      "id, timezone, expected_start_date, actual_start_date, actual_end_date, end_confirmed, ramadan_length",
    )
    .eq("type", "ramadan")
    .eq("status", "active")
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  const schedule = resolveSchedule(campaign ?? null);
  const timezone = campaign?.timezone || CAMPAIGN_TIMEZONE;
  const todayLabel = formatLongDate(schedule.today, timezone);
  const todayKey = calendarKeyFor(schedule.today);
  const year = schedule.today.slice(0, 4);

  if (campaign && schedule.phase === "during" && schedule.dayNumber) {
    const { data } = await supabaseAdmin
      .from("content_items")
      .select(PUBLIC_COLUMNS)
      .eq("campaign_id", campaign.id)
      .eq("content_type", "ramadan_day")
      .eq("day_number", schedule.dayNumber)
      .in("status", ["approved", "published"])
      .maybeSingle();
    const base = {
      schedule,
      todayLabel,
      displayKey: todayKey,
      displayLabel: todayLabel,
      dayOfYear: dayOfYearFor(todayKey),
      totalDays: YEAR_JOURNEY_DAYS,
      isFallback: false,
    };
    if (data) return { mode: "ramadan", ...base, content: toPublic(data) };
    return { mode: "preparing", ...base, content: null };
  }

  // Server-side guard: only today or an earlier date this year may be requested.
  let target = todayKey;
  if (requestedKey && isValidCalendarKey(requestedKey) && requestedKey <= todayKey) {
    // …and only when that date actually has approved content.
    const { data: allowed } = await supabaseAdmin
      .from("content_items")
      .select("id")
      .eq("content_type", "daily")
      .eq("calendar_key", requestedKey)
      .in("status", ["approved", "published"])
      .maybeSingle();
    if (allowed) target = requestedKey;
  }

  const displayIso = `${year}-${target}`;
  const displayLabel = formatLongDate(displayIso, timezone);
  // Leap day falls back to 02-28 when no 02-29 entry is approved.
  const candidates =
    target === "02-29" ? ["02-29", "02-28", displayIso] : [target, displayIso];

  const base = {
    schedule,
    todayLabel,
    displayKey: target,
    displayLabel,
    dayOfYear: dayOfYearFor(target),
    totalDays: YEAR_JOURNEY_DAYS,
  };

  const { data: matches } = await supabaseAdmin
    .from("content_items")
    .select(PUBLIC_COLUMNS)
    .eq("content_type", "daily")
    .in("calendar_key", candidates)
    .in("status", ["approved", "published"])
    .limit(3);

  const exact =
    candidates.map((k) => (matches ?? []).find((m) => m.calendar_key === k)).find(Boolean) ?? null;
  if (exact) {
    return { mode: "year_round", ...base, isFallback: false, content: toPublic(exact) };
  }

  // Fallback: the most recently updated approved evergreen entry.
  const { data: fallback } = await supabaseAdmin
    .from("content_items")
    .select(PUBLIC_COLUMNS)
    .eq("content_type", "daily")
    .in("status", ["approved", "published"])
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (fallback) {
    return { mode: "year_round", ...base, isFallback: true, content: toPublic(fallback) };
  }
  return { mode: "preparing", ...base, isFallback: false, content: null };
}

/** Public list of calendar keys that have approved content (safe to expose). */
export async function getApprovedDailyKeys(): Promise<string[]> {
  const supabaseAdmin = await getAdminClient();
  const { data } = await supabaseAdmin
    .from("content_items")
    .select("calendar_key")
    .eq("content_type", "daily")
    .in("status", ["approved", "published"])
    .limit(500);
  return (data ?? [])
    .map((r) => r.calendar_key ?? "")
    .filter((k) => isValidCalendarKey(k));
}

/** Resolve an active QR campaign slug to its database-driven destination. */
export async function resolveQrSlug(slug: string) {
  const supabaseAdmin = await getAdminClient();
  const { data } = await supabaseAdmin
    .from("qr_campaigns")
    .select("id, slug, active, destination_path")
    .eq("slug", slug)
    .eq("active", true)
    .maybeSingle();
  return data;
}
/**
 * Public per-day YouTube clip links for the Ramadan journey.
 * Returns a map of day number -> raw YouTube URL (null when no clip is set).
 * Only the URL is exposed; it is client-provided public video content.
 */
export async function getRamadanClipUrls(): Promise<Record<number, string>> {
  const supabaseAdmin = await getAdminClient();
  const { data: campaign } = await supabaseAdmin
    .from("campaigns")
    .select("id")
    .eq("type", "ramadan")
    .eq("status", "active")
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();
  if (!campaign) return {};
  const { data } = await supabaseAdmin
    .from("content_items")
    .select("day_number, youtube_url")
    .eq("campaign_id", campaign.id)
    .eq("content_type", "ramadan_day")
    .not("youtube_url", "is", null);
  const map: Record<number, string> = {};
  for (const row of data ?? []) {
    if (row.day_number && row.youtube_url) map[row.day_number] = row.youtube_url;
  }
  return map;
}

/** Public schedule resolved from the active Ramadan campaign only. */
export async function getPublicSchedule(): Promise<ResolvedSchedule> {
  const supabaseAdmin = await getAdminClient();
  const { data: campaign } = await supabaseAdmin
    .from("campaigns")
    .select(
      "id, timezone, expected_start_date, actual_start_date, actual_end_date, end_confirmed, ramadan_length",
    )
    .eq("type", "ramadan")
    .eq("status", "active")
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();
  return resolveSchedule(campaign ?? null);
}
