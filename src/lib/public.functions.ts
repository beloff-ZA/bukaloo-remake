import { createServerFn } from "@tanstack/react-start";
import type { TrackEventInput } from "./analytics.server";

export const trackEvent = createServerFn({ method: "POST" })
  .inputValidator((input: TrackEventInput) => input)
  .handler(async ({ data }) => {
    const { recordEvent } = await import("./analytics.server");
    return recordEvent(data);
  });

export const getToday = createServerFn({ method: "GET" })
  .inputValidator((input: { date?: string; qr?: string } | undefined) => ({
    date: typeof input?.date === "string" ? input.date.slice(0, 5) : undefined,
    qr: typeof input?.qr === "string" ? input.qr.slice(0, 64) : undefined,
  }))
  .handler(async ({ data }) => {
    const { getTodayPayload, getApprovedDailyKeys, resolveQrSlug } = await import(
      "./content.server"
    );
    const [payload, approvedKeys, qrCampaign] = await Promise.all([
      getTodayPayload(data.date),
      getApprovedDailyKeys(),
      data.qr ? resolveQrSlug(data.qr) : Promise.resolve(null),
    ]);
    // Autoplay is only ever offered for a server-validated, active QR campaign.
    return { ...payload, approvedKeys, qrVerified: Boolean(qrCampaign) };
  });

export const getSchedule = createServerFn({ method: "GET" }).handler(async () => {
  const { getPublicSchedule } = await import("./content.server");
  return getPublicSchedule();
});