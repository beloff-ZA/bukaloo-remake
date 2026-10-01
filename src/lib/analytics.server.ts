import type { Database } from "@/integrations/supabase/types";

export const ALLOWED_EVENT_TYPES = [
  "qr_open",
  "page_view",
  "content_view",
  "audio_play",
  "share",
  "download",
  "ameen",
  "video_play",
  "video_complete",
  "video_replay",
  "video_unmute",
] as const;

export type AnalyticsEventType = (typeof ALLOWED_EVENT_TYPES)[number];

export interface TrackEventInput {
  eventType: string;
  visitorId?: string | null;
  sessionId?: string | null;
  qrSlug?: string | null;
  dayNumber?: number | null;
  pagePath?: string | null;
  deviceCategory?: string | null;
  referrer?: string | null;
  platform?: string | null;
}

const ALLOWED_PLATFORMS = ["native", "whatsapp", "instagram", "image", "link"] as const;

function clamp(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  return trimmed.slice(0, max);
}

function clampId(value: unknown): string | null {
  const v = clamp(value, 64);
  if (!v) return null;
  return /^[A-Za-z0-9_-]{8,64}$/.test(v) ? v : null;
}

export async function getAdminClient() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

/**
 * Server-side, validated analytics write. Never stores names, emails or IP
 * addresses — only opaque anonymous identifiers generated in the browser.
 */
export async function recordEvent(input: TrackEventInput): Promise<{ ok: boolean }> {
  const eventType = ALLOWED_EVENT_TYPES.find((t) => t === input.eventType);
  if (!eventType) return { ok: false };

  const supabaseAdmin = await getAdminClient();

  let qrCampaignId: string | null = null;
  let campaignId: string | null = null;
  const qrSlug = clamp(input.qrSlug, 64);
  if (qrSlug) {
    const { data } = await supabaseAdmin
      .from("qr_campaigns")
      .select("id, campaign_id")
      .eq("slug", qrSlug)
      .eq("active", true)
      .maybeSingle();
    qrCampaignId = data?.id ?? null;
    campaignId = data?.campaign_id ?? null;
  }

  const day =
    typeof input.dayNumber === "number" && input.dayNumber >= 1 && input.dayNumber <= 30
      ? Math.round(input.dayNumber)
      : null;

  const device = clamp(input.deviceCategory, 16);
  const row: Database["public"]["Tables"]["analytics_events"]["Insert"] = {
    event_type: eventType,
    anonymous_visitor_id: clampId(input.visitorId),
    session_id: clampId(input.sessionId),
    qr_campaign_id: qrCampaignId,
    campaign_id: campaignId,
    day_number: day,
    page_path: clamp(input.pagePath, 200),
    device_category:
      device && ["mobile", "tablet", "desktop"].includes(device) ? device : null,
    referrer: clamp(input.referrer, 200),
    platform:
      ALLOWED_PLATFORMS.find((p) => p === clamp(input.platform, 16)) ?? null,
  };

  const { error } = await supabaseAdmin.from("analytics_events").insert(row);
  if (error) {
    console.error("analytics insert failed", error.message);
    return { ok: false };
  }
  return { ok: true };
}