import { createServerFn } from "@tanstack/react-start";
import type { TrackEventInput } from "./analytics.server";

export const trackEvent = createServerFn({ method: "POST" })
  .inputValidator((input: TrackEventInput) => input)
  .handler(async ({ data }) => {
    const { recordEvent } = await import("./analytics.server");
    return recordEvent(data);
  });

export const getToday = createServerFn({ method: "GET" })
  .inputValidator((input: { date?: string } | undefined) => ({
    date: typeof input?.date === "string" ? input.date.slice(0, 5) : undefined,
  }))
  .handler(async ({ data }) => {
    const { getTodayPayload, getApprovedDailyKeys } = await import("./content.server");
    const [payload, approvedKeys] = await Promise.all([
      getTodayPayload(data.date),
      getApprovedDailyKeys(),
    ]);
    return { ...payload, approvedKeys };
  });

export const getSchedule = createServerFn({ method: "GET" }).handler(async () => {
  const { getPublicSchedule } = await import("./content.server");
  return getPublicSchedule();
});