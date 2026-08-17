export const CAMPAIGN_TIMEZONE = "Africa/Johannesburg";

/**
 * Preview simulation: unlock the first N nights for review without touching the
 * production schedule in the database. Set to 0 to follow the live schedule only.
 * Shared by the public page and the QR redirect so both agree on "latest night".
 */
export const SIMULATION_UNLOCKED_DAYS = 10;

/** Latest Ramadan night currently unlocked (0 when nothing is open). */
export function currentUnlockedDay(schedule: {
  phase: PublicPhase;
  dayNumber: number | null;
  length?: number;
}): number {
  if (schedule.phase === "post") return 0;
  const max = schedule.length && schedule.length > 0 ? schedule.length : 30;
  const live = schedule.phase === "during" ? (schedule.dayNumber ?? 0) : 0;
  return Math.min(Math.max(live, SIMULATION_UNLOCKED_DAYS), max);
}

export type PublicPhase = "pre" | "during" | "post";

export interface CampaignSchedule {
  expected_start_date: string | null;
  actual_start_date: string | null;
  actual_end_date: string | null;
  end_confirmed: boolean;
  ramadan_length: number | null;
  timezone?: string | null;
}

export interface ResolvedSchedule {
  phase: PublicPhase;
  dayNumber: number | null;
  today: string;
  length: number;
  startDate: string | null;
  endDate: string | null;
}

/** Current calendar date (YYYY-MM-DD) in the campaign timezone. */
export function todayInTimezone(
  timezone: string = CAMPAIGN_TIMEZONE,
  now: Date = new Date(),
): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

function toUtcDays(isoDate: string): number {
  const [y, m, d] = isoDate.split("-").map(Number);
  return Math.floor(Date.UTC(y ?? 1970, (m ?? 1) - 1, d ?? 1) / 86_400_000);
}

export function addDays(isoDate: string, days: number): string {
  const ms = (toUtcDays(isoDate) + days) * 86_400_000;
  return new Date(ms).toISOString().slice(0, 10);
}

export function daysBetween(from: string, to: string): number {
  return toUtcDays(to) - toUtcDays(from);
}

export function resolveSchedule(
  campaign: CampaignSchedule | null,
  now: Date = new Date(),
): ResolvedSchedule {
  const timezone = campaign?.timezone || CAMPAIGN_TIMEZONE;
  const today = todayInTimezone(timezone, now);
  const length = campaign?.ramadan_length === 29 ? 29 : 30;
  const start = campaign?.actual_start_date ?? null;

  if (!start) {
    return { phase: "pre", dayNumber: null, today, length, startDate: null, endDate: null };
  }

  const endDate =
    campaign?.end_confirmed && campaign.actual_end_date
      ? campaign.actual_end_date
      : addDays(start, length - 1);

  if (daysBetween(start, today) < 0) {
    return { phase: "pre", dayNumber: null, today, length, startDate: start, endDate };
  }
  if (daysBetween(endDate, today) > 0) {
    return { phase: "post", dayNumber: null, today, length, startDate: start, endDate };
  }

  const dayNumber = Math.min(daysBetween(start, today) + 1, length);
  return { phase: "during", dayNumber, today, length, startDate: start, endDate };
}