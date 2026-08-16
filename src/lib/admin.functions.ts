import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type {
  AdminContentPatch,
  CampaignPatch,
  AnalyticsRange,
  QrCampaignPatch,
} from "./admin.server";
import type { Database } from "@/integrations/supabase/types";

type ContentStatus = Database["public"]["Enums"]["content_status"];

export const getMyProfile = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { loadProfile } = await import("./admin.server");
    return loadProfile(context.supabase, context.userId);
  });

export const activateAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { activateProfile } = await import("./admin.server");
    return activateProfile(context.supabase, context.userId);
  });

export const getDashboard = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { range: AnalyticsRange }) => input)
  .handler(async ({ context, data }) => {
    const { loadDashboard } = await import("./admin.server");
    return loadDashboard(context.supabase, context.userId, data.range);
  });

export const saveCampaign = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: CampaignPatch) => input)
  .handler(async ({ context, data }) => {
    const { updateCampaign } = await import("./admin.server");
    return updateCampaign(context.supabase, context.userId, data);
  });

export const saveContentItem = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: AdminContentPatch) => input)
  .handler(async ({ context, data }) => {
    const { updateContentItem } = await import("./admin.server");
    return updateContentItem(context.supabase, context.userId, data);
  });

export const ensureYearRoundSlot = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { calendarKey: string }) => input)
  .handler(async ({ context, data }) => {
    const { createYearRoundSlot } = await import("./admin.server");
    return createYearRoundSlot(context.supabase, context.userId, data.calendarKey);
  });

export const bulkSetContentStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    (input: { ids: string[]; status: ContentStatus; confirm: boolean }) => input,
  )
  .handler(async ({ context, data }) => {
    const { bulkUpdateStatus } = await import("./admin.server");
    return bulkUpdateStatus(context.supabase, context.userId, data);
  });

export const saveQrCampaign = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: QrCampaignPatch) => input)
  .handler(async ({ context, data }) => {
    const { upsertQrCampaign } = await import("./admin.server");
    return upsertQrCampaign(context.supabase, context.userId, data);
  });