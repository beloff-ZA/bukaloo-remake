export const TOTAL_DAYS = 30;

/** Demo start date for the Ramadan journey (placeholder for the 2027 season). */
export const RAMADAN_START = new Date("2027-02-10T00:00:00");

const SYNODIC_MONTH = 29.53;

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function getDateForDay(day: number): Date {
  const date = new Date(RAMADAN_START);
  date.setDate(date.getDate() + (day - 1));
  return date;
}

/** Current day of the fast, clamped to 1..30. Returns 1 before Ramadan begins. */
export function getCurrentDayNumber(now: Date = new Date()): number {
  const diff = startOfDay(now).getTime() - startOfDay(RAMADAN_START).getTime();
  const dayNumber = Math.floor(diff / 86_400_000) + 1;
  if (dayNumber < 1) return 1;
  if (dayNumber > TOTAL_DAYS) return TOTAL_DAYS;
  return dayNumber;
}

export interface MoonPhaseInfo {
  /** 0 = new moon, 1 = full moon. */
  illumination: number;
  waxing: boolean;
  name: string;
}

export function getMoonPhase(day: number): MoonPhaseInfo {
  const age = day % SYNODIC_MONTH;
  const angle = (2 * Math.PI * age) / SYNODIC_MONTH;
  const illumination = (1 - Math.cos(angle)) / 2;
  const waxing = age < SYNODIC_MONTH / 2;

  let name: string;
  if (illumination < 0.04) name = "New moon";
  else if (illumination > 0.96) name = "Full moon";
  else if (illumination < 0.45) name = waxing ? "Waxing crescent" : "Waning crescent";
  else if (illumination < 0.55) name = waxing ? "First quarter" : "Last quarter";
  else name = waxing ? "Waxing gibbous" : "Waning gibbous";

  return { illumination, waxing, name };
}

export function formatDayDate(day: number): string {
  return getDateForDay(day).toLocaleDateString("en-ZA", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}
