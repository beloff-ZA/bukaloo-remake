import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { resolveSchedule } from "./schedule";

type Client = SupabaseClient<Database>;
type Profile = Database["public"]["Tables"]["profiles"]["Row"];

export type AnalyticsRange = "today" | "7d" | "30d";

export interface CampaignPatch {
  id: string;
  expected_start_date: string | null;
  actual_start_date: string | null;
  actual_end_date: string | null;
  end_confirmed: boolean;
  ramadan_length: number | null;
}

export interface AdminContentPatch {
  id: string;
  reflection?: string | null;
  guided_opening?: string | null;
  closing_prayer?: string | null;
  flap_message?: string | null;
  image_url?: string | null;
  youtube_url?: string | null;
  audio_enabled?: boolean;
  status?: Database["public"]["Enums"]["content_status"];
  title?: string;
  quran_arabic?: string | null;
  quran_translation?: string | null;
  quran_reference?: string | null;
  confirmQuranEdit?: boolean;
}

export async function loadProfile(supabase: Client, userId: string): Promise<Profile | null> {
  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();
  if (!data || !data.active) return null;
  return data;
}

export async function activateProfile(supabase: Client, userId: string) {
  const existing = await loadProfile(supabase, userId);
  if (existing) return { ok: true as const, role: existing.role };

  const { data, error } = await supabase.rpc("activate_allowlisted_admin");
  if (error) return { ok: false as const, message: error.message };
  return { ok: true as const, role: data };
}

async function requireProfile(supabase: Client, userId: string): Promise<Profile> {
  const profile = await loadProfile(supabase, userId);
  if (!profile) throw new Error("Your account does not have an active Bu-ka admin profile.");
  return profile;
}

function rangeStart(range: AnalyticsRange): string {
  const days = range === "today" ? 0 : range === "7d" ? 6 : 29;
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() - days);
  return d.toISOString();
}

export async function loadDashboard(supabase: Client, userId: string, range: AnalyticsRange) {
  const profile = await requireProfile(supabase, userId);

  const { data: events } = await supabase
    .from("analytics_events")
    .select("event_type, anonymous_visitor_id, qr_campaign_id")
    .gte("created_at", rangeStart(range))
    .limit(50000);

  const totals: Record<string, number> = {};
  const visitors = new Set<string>();
  const scansByQr: Record<string, number> = {};
  for (const e of events ?? []) {
    totals[e.event_type] = (totals[e.event_type] ?? 0) + 1;
    if (e.anonymous_visitor_id) visitors.add(e.anonymous_visitor_id);
    if (e.event_type === "qr_open" && e.qr_campaign_id)
      scansByQr[e.qr_campaign_id] = (scansByQr[e.qr_campaign_id] ?? 0) + 1;
  }

  // Aggregate Ameen reactions. Visitor identifiers are never selected or returned.
  const [{ count: ameenInRange }, { data: ameenRows }] = await Promise.all([
    supabase
      .from("content_reactions")
      .select("id", { count: "exact", head: true })
      .eq("reaction_type", "ameen")
      .gte("created_at", rangeStart(range)),
    supabase
      .from("content_reactions")
      .select("content_item_id")
      .eq("reaction_type", "ameen")
      .limit(100000),
  ]);
  const ameenByContent: Record<string, number> = {};
  for (const r of ameenRows ?? []) {
    ameenByContent[r.content_item_id] = (ameenByContent[r.content_item_id] ?? 0) + 1;
  }

  const { data: qrCampaigns } = await supabase
    .from("qr_campaigns")
    .select("*")
    .order("is_primary", { ascending: false })
    .order("created_at", { ascending: true });

  const qrList = (qrCampaigns ?? []).map((q) => ({ ...q, scans: scansByQr[q.id] ?? 0 }));
  const primaryQr = qrList.find((q) => q.is_primary && q.active) ?? qrList[0] ?? null;

  const { data: campaign } = await supabase
    .from("campaigns")
    .select("*")
    .eq("type", "ramadan")
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  const { data: days } = campaign
    ? await supabase
        .from("content_items")
        .select("*")
        .eq("campaign_id", campaign.id)
        .eq("content_type", "ramadan_day")
        .order("day_number", { ascending: true })
    : { data: [] };

  const { data: yearRound } = await supabase
    .from("content_items")
    .select("*")
    .eq("content_type", "daily")
    .order("calendar_key", { ascending: true })
    .limit(400);

  const schedule = resolveSchedule(campaign ?? null);
  const monthDay = schedule.today.slice(5);
  const approved = (yearRound ?? []).filter(
    (i) => i.status === "approved" || i.status === "published",
  );
  const exactDaily =
    approved.find((i) => i.calendar_key === monthDay || i.calendar_key === schedule.today) ??
    (monthDay === "02-29" ? approved.find((i) => i.calendar_key === "02-28") : undefined) ??
    null;
  const activeDaily =
    exactDaily ?? [...approved].sort((a, b) => (a.updated_at < b.updated_at ? 1 : -1))[0] ?? null;

  const all = yearRound ?? [];
  const yearRoundCounts = {
    total: all.length,
    missing: all.filter((i) => !i.title && i.status === "draft").length,
    draft: all.filter((i) => i.status === "draft").length,
    review: all.filter((i) => i.status === "review").length,
    approved: all.filter((i) => i.status === "approved").length,
    published: all.filter((i) => i.status === "published").length,
  };

  return {
    profile: {
      email: profile.email,
      display_name: profile.display_name,
      role: profile.role,
    },
    range,
    metrics: {
      qrOpens: totals["qr_open"] ?? 0,
      estimatedUniqueVisitors: visitors.size,
      contentViews: totals["content_view"] ?? 0,
      pageViews: totals["page_view"] ?? 0,
      audioPlays: totals["audio_play"] ?? 0,
      shares: totals["share"] ?? 0,
      downloads: totals["download"] ?? 0,
      uniqueAmeen: ameenInRange ?? 0,
    },
    ameenByContent,
    campaign,
    schedule,
    days: days ?? [],
    yearRound: yearRound ?? [],
    activeDailyId: activeDaily?.id ?? null,
    yearRoundCounts,
    todayKey: monthDay,
    /** True when the public page is showing a fallback rather than today's own entry. */
    usingFallback: !exactDaily && Boolean(activeDaily),
    qr: {
      slug: primaryQr?.slug ?? "ramadan-day-1",
      path: `/q/${primaryQr?.slug ?? "ramadan-day-1"}`,
      active: primaryQr?.active ?? true,
    },
    qrCampaigns: qrList,
  };
}

export interface QrCampaignPatch {
  id?: string;
  slug: string;
  name: string;
  active: boolean;
  source: string | null;
  product: string | null;
  retailer: string | null;
  batch: string | null;
  destination_path: string;
  is_primary: boolean;
}

const SLUG_RE = /^[a-z0-9][a-z0-9-]{1,62}$/;

/**
 * Create or update a QR campaign. Renaming a primary printed slug automatically
 * keeps the previous slug alive as an inactive-free legacy alias so old codes work.
 */
export async function upsertQrCampaign(supabase: Client, userId: string, patch: QrCampaignPatch) {
  await requireProfile(supabase, userId);

  const slug = patch.slug.trim().toLowerCase();
  if (!SLUG_RE.test(slug)) {
    return { ok: false as const, message: "Slug must be lowercase letters, numbers and hyphens." };
  }
  if (!patch.name.trim()) return { ok: false as const, message: "Give the campaign a name." };
  const destination = patch.destination_path.startsWith("/")
    ? patch.destination_path.trim()
    : "/ramadan?day=1";

  const { data: clash } = await supabase
    .from("qr_campaigns")
    .select("id")
    .eq("slug", slug)
    .maybeSingle();
  if (clash && clash.id !== patch.id) {
    return { ok: false as const, message: `The slug "${slug}" is already in use.` };
  }

  const row = {
    slug,
    name: patch.name.trim(),
    active: patch.active,
    source: patch.source,
    product: patch.product,
    retailer: patch.retailer,
    batch: patch.batch,
    destination_path: destination,
    is_primary: patch.is_primary,
  };

  let aliasNote = "";
  if (patch.id) {
    const { data: existing } = await supabase
      .from("qr_campaigns")
      .select("*")
      .eq("id", patch.id)
      .maybeSingle();

    if (existing && existing.slug !== slug) {
      const { error: aliasError } = await supabase.from("qr_campaigns").insert({
        slug: existing.slug,
        name: `${existing.name} (legacy alias)`,
        active: true,
        campaign_id: existing.campaign_id,
        source: existing.source,
        product: existing.product,
        retailer: existing.retailer,
        batch: existing.batch,
        destination_path: destination,
        is_primary: false,
      });
      if (aliasError) return { ok: false as const, message: aliasError.message };
      aliasNote = ` The old code /q/${existing.slug} was kept as a legacy alias.`;
    }

    const { error } = await supabase.from("qr_campaigns").update(row).eq("id", patch.id);
    if (error) return { ok: false as const, message: error.message };
  } else {
    const { error } = await supabase.from("qr_campaigns").insert(row);
    if (error) return { ok: false as const, message: error.message };
  }

  if (patch.is_primary) {
    await supabase.from("qr_campaigns").update({ is_primary: false }).neq("slug", slug);
  }

  return { ok: true as const, message: `QR campaign saved.${aliasNote}` };
}

export async function updateCampaign(supabase: Client, userId: string, patch: CampaignPatch) {
  const profile = await requireProfile(supabase, userId);
  if (profile.role !== "admin") {
    return {
      ok: false as const,
      message: "Only active administrators can activate or change the Ramadan schedule.",
    };
  }
  if (patch.actual_start_date !== null && !/^\d{4}-\d{2}-\d{2}$/.test(patch.actual_start_date)) {
    return { ok: false as const, message: "Enter a valid first fasting date." };
  }

  if (patch.ramadan_length !== null && ![29, 30].includes(patch.ramadan_length)) {
    return { ok: false as const, message: "Ramadan length must be 29 or 30 days." };
  }
  if (patch.end_confirmed && !patch.actual_end_date) {
    return { ok: false as const, message: "Confirm an actual end date before marking the end as confirmed." };
  }
  if (
    patch.actual_start_date &&
    patch.actual_end_date &&
    patch.actual_end_date < patch.actual_start_date
  ) {
    return { ok: false as const, message: "The end date cannot be before the start date." };
  }

  const { data: existing } = await supabase
    .from("campaigns")
    .select("actual_start_date")
    .eq("id", patch.id)
    .maybeSingle();
  if (!existing) return { ok: false as const, message: "Campaign not found." };

  const update: Database["public"]["Tables"]["campaigns"]["Update"] = {
    expected_start_date: patch.expected_start_date,
    actual_start_date: patch.actual_start_date,
    actual_end_date: patch.actual_end_date,
    end_confirmed: patch.end_confirmed,
    ramadan_length: patch.ramadan_length,
  };
  if (existing.actual_start_date !== patch.actual_start_date) {
    update.schedule_activated_at = patch.actual_start_date ? new Date().toISOString() : null;
    update.schedule_activated_by = patch.actual_start_date ? userId : null;
    update.schedule_activated_by_email = patch.actual_start_date ? profile.email : null;
  }

  const { data: saved, error } = await supabase
    .from("campaigns")
    .update(update)
    .eq("id", patch.id)
    .select("id");

  if (error) return { ok: false as const, message: error.message };
  if (!saved?.length) {
    return { ok: false as const, message: "Schedule not saved — administrator access required." };
  }
  return { ok: true as const, message: "Campaign schedule saved." };
}

export async function updateContentItem(
  supabase: Client,
  userId: string,
  patch: AdminContentPatch,
) {
  await requireProfile(supabase, userId);

  const touchesQuran =
    patch.quran_arabic !== undefined ||
    patch.quran_translation !== undefined ||
    patch.quran_reference !== undefined;

  if (touchesQuran && !patch.confirmQuranEdit) {
    return { ok: false as const, message: "Quran text changes require explicit confirmation." };
  }

  if (patch.youtube_url !== undefined && patch.youtube_url !== null && patch.youtube_url.trim()) {
    const { parseYouTubeId } = await import("./youtube");
    if (!parseYouTubeId(patch.youtube_url)) {
      return {
        ok: false as const,
        message: "That doesn't look like a YouTube link. Use a watch, Shorts or youtu.be URL.",
      };
    }
  }

  const update: Database["public"]["Tables"]["content_items"]["Update"] = {};
  if (patch.title !== undefined) update.title = patch.title;
  if (patch.reflection !== undefined) update.reflection = patch.reflection;
  if (patch.guided_opening !== undefined) update.guided_opening = patch.guided_opening;
  if (patch.closing_prayer !== undefined) update.closing_prayer = patch.closing_prayer;
  if (patch.flap_message !== undefined) update.flap_message = patch.flap_message;
  if (patch.image_url !== undefined) update.image_url = patch.image_url;
  if (patch.youtube_url !== undefined) {
    update.youtube_url = patch.youtube_url?.trim() ? patch.youtube_url.trim() : null;
  }
  if (patch.audio_enabled !== undefined) update.audio_enabled = patch.audio_enabled;
  if (patch.status !== undefined) update.status = patch.status;
  if (patch.quran_arabic !== undefined) update.quran_arabic = patch.quran_arabic;
  if (patch.quran_translation !== undefined) update.quran_translation = patch.quran_translation;
  if (patch.quran_reference !== undefined) update.quran_reference = patch.quran_reference;

  const { error } = await supabase.from("content_items").update(update).eq("id", patch.id);
  if (error) return { ok: false as const, message: error.message };
  return { ok: true as const, message: "Content saved." };
}

export async function createYearRoundSlot(
  supabase: Client,
  userId: string,
  calendarKey: string,
) {
  await requireProfile(supabase, userId);
  if (!/^(\d{4}-)?\d{2}-\d{2}$/.test(calendarKey)) {
    return { ok: false as const, message: "Invalid date." };
  }

  const { error } = await supabase
    .from("content_items")
    .insert({ content_type: "daily", calendar_key: calendarKey, title: "", status: "draft" });

  if (error && !error.message.includes("duplicate")) {
    return { ok: false as const, message: error.message };
  }
  return { ok: true as const, message: "Draft slot ready." };
}

/** Bulk status change for reviewed year-round drafts. Requires explicit confirmation. */
export async function bulkUpdateStatus(
  supabase: Client,
  userId: string,
  input: { ids: string[]; status: Database["public"]["Enums"]["content_status"]; confirm: boolean },
) {
  await requireProfile(supabase, userId);
  if (!input.confirm) {
    return { ok: false as const, message: "Bulk status changes require explicit confirmation." };
  }
  const ids = input.ids.slice(0, 400);
  if (!ids.length) return { ok: false as const, message: "No items selected." };

  const update: Database["public"]["Tables"]["content_items"]["Update"] = {
    status: input.status,
  };
  if (input.status === "approved" || input.status === "published") {
    update.needs_religious_review = false;
  }

  const { error } = await supabase
    .from("content_items")
    .update(update)
    .in("id", ids)
    .eq("content_type", "daily");

  if (error) return { ok: false as const, message: error.message };
  return { ok: true as const, message: `${ids.length} entries set to ${input.status}.` };
}
