import { resolveSchedule } from "./schedule";
import type { ResolvedSchedule } from "./schedule";
import { getAdminClient } from "./analytics.server";

export interface PublicContent {
  id: string;
  dayNumber: number | null;
  title: string;
  reflection: string | null;
  quranArabic: string | null;
  quranTranslation: string | null;
  quranReference: string | null;
  extraVerses: { arabic: string; english: string }[];
  imageUrl: string | null;
  audioEnabled: boolean;
}

export interface TodayPayload {
  mode: "ramadan" | "year_round" | "preparing";
  schedule: ResolvedSchedule;
  content: PublicContent | null;
}

function toPublic(row: Record<string, unknown>): PublicContent {
  const extra = Array.isArray(row["extra_verses"])
    ? (row["extra_verses"] as { arabic: string; english: string }[])
    : [];
  return {
    id: String(row["id"]),
    dayNumber: (row["day_number"] as number | null) ?? null,
    title: String(row["title"] ?? ""),
    reflection: (row["reflection"] as string | null) ?? null,
    quranArabic: (row["quran_arabic"] as string | null) ?? null,
    quranTranslation: (row["quran_translation"] as string | null) ?? null,
    quranReference: (row["quran_reference"] as string | null) ?? null,
    extraVerses: extra,
    imageUrl: (row["image_url"] as string | null) ?? null,
    audioEnabled: Boolean(row["audio_enabled"]),
  };
}

const PUBLIC_COLUMNS =
  "id, day_number, title, reflection, quran_arabic, quran_translation, quran_reference, extra_verses, image_url, audio_enabled";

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

  if (campaign && schedule.phase === "during" && schedule.dayNumber) {
    const { data } = await supabaseAdmin
      .from("content_items")
      .select(PUBLIC_COLUMNS)
      .eq("campaign_id", campaign.id)
      .eq("content_type", "ramadan_day")
      .eq("day_number", schedule.dayNumber)
      .in("status", ["approved", "published"])
      .maybeSingle();
    if (data) return { mode: "ramadan", schedule, content: toPublic(data) };
    return { mode: "preparing", schedule, content: null };
  }

  const { data: daily } = await supabaseAdmin
    .from("content_items")
    .select(PUBLIC_COLUMNS)
    .eq("content_type", "daily")
    .eq("calendar_key", schedule.today)
    .in("status", ["approved", "published"])
    .maybeSingle();

  if (daily) return { mode: "year_round", schedule, content: toPublic(daily) };
  return { mode: "preparing", schedule, content: null };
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