import { createServerFn } from "@tanstack/react-start";
import type { TrackEventInput } from "./analytics.server";

export const trackEvent = createServerFn({ method: "POST" })
  .inputValidator((input: TrackEventInput) => input)
  .handler(async ({ data }) => {
    const { recordEvent } = await import("./analytics.server");
    return recordEvent(data);
  });

export const getToday = createServerFn({ method: "GET" }).handler(async () => {
  const { getTodayPayload } = await import("./content.server");
  return getTodayPayload();
});

export const getSchedule = createServerFn({ method: "GET" }).handler(async () => {
  const { getPublicSchedule } = await import("./content.server");
  return getPublicSchedule();
});