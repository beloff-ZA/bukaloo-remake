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

export async function getTodayPayload(): Promise<TodayPayload> {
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
  const todayLabel = formatLongDate(schedule.today, campaign?.timezone || CAMPAIGN_TIMEZONE);

  if (campaign && schedule.phase === "during" && schedule.dayNumber) {
    const { data } = await supabaseAdmin
      .from("content_items")
      .select(PUBLIC_COLUMNS)
      .eq("campaign_id", campaign.id)
      .eq("content_type", "ramadan_day")
      .eq("day_number", schedule.dayNumber)
      .in("status", ["approved", "published"])
      .maybeSingle();
    if (data) return { mode: "ramadan", schedule, todayLabel, content: toPublic(data) };
    return { mode: "preparing", schedule, todayLabel, content: null };
  }

  // Match the evergreen month/day key first, then the full date key.
  const { data: matches } = await supabaseAdmin
    .from("content_items")
    .select(PUBLIC_COLUMNS)
    .eq("content_type", "daily")
    .in("calendar_key", [calendarKeyFor(schedule.today), schedule.today])
    .in("status", ["approved", "published"])
    .limit(2);

  const exact = matches?.[0];
  if (exact) return { mode: "year_round", schedule, todayLabel, content: toPublic(exact) };

  // Fallback: the most recently updated approved evergreen entry.
  const { data: fallback } = await supabaseAdmin
    .from("content_items")
    .select(PUBLIC_COLUMNS)
    .eq("content_type", "daily")
    .in("status", ["approved", "published"])
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (fallback) return { mode: "year_round", schedule, todayLabel, content: toPublic(fallback) };
  return { mode: "preparing", schedule, todayLabel, content: null };
}

export async function resolveQrSlug(slug: string) {
  const supabaseAdmin = await getAdminClient();
  const { data } = await supabaseAdmin
    .from("qr_campaigns")
    .select("id, slug, active")
    .eq("slug", slug)
    .eq("active", true)
    .maybeSingle();
  return data;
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
