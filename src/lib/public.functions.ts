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

export const getSchedule = createServerFn({ method: "GET" })
  .inputValidator((input: { qr?: string } | undefined) => ({
    qr: typeof input?.qr === "string" ? input.qr.slice(0, 64) : undefined,
  }))
  .handler(async ({ data }) => {
    const { getPublicSchedule, resolveQrSlug, getRamadanClipUrls } = await import(
      "./content.server"
    );
    const [schedule, qrCampaign, clipUrls] = await Promise.all([
      getPublicSchedule(),
      data.qr ? resolveQrSlug(data.qr) : Promise.resolve(null),
      getRamadanClipUrls(),
    ]);
    // Autoplay is only ever offered for a server-validated, active QR campaign.
    return { ...schedule, qrVerified: Boolean(qrCampaign), clipUrls };
  });

const visitorInput = (input: { contentItemId: string; visitorId?: string | null }) => ({
  contentItemId: String(input.contentItemId ?? "").slice(0, 64),
  visitorId: typeof input.visitorId === "string" ? input.visitorId.slice(0, 64) : null,
});

/** Safe aggregate: total unique Ameens plus whether this browser already said Ameen. */
export const getAmeen = createServerFn({ method: "POST" })
  .inputValidator(visitorInput)
  .handler(async ({ data }) => {
    const { getAmeenState } = await import("./reactions.server");
    return getAmeenState(data.contentItemId, data.visitorId);
  });

export const sayAmeen = createServerFn({ method: "POST" })
  .inputValidator(visitorInput)
  .handler(async ({ data }) => {
    if (!data.visitorId) return { count: 0, reacted: false, alreadyReacted: false };
    const { addAmeen } = await import("./reactions.server");
    return addAmeen(data.contentItemId, data.visitorId);
  });
