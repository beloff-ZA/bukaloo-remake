import { describe, expect, it } from "vitest";
import { currentUnlockedDay, resolveSchedule } from "./schedule";
import { parseYouTubeId } from "./youtube";

const base = { expected_start_date: "2027-02-08", actual_end_date: null, end_confirmed: false };
// SAST = UTC+2
const at = (sast: string) => new Date(`${sast}+02:00`);

describe("moon-sighting schedule", () => {
  it("stays pre-start while actual_start_date is null", () => {
    const s = resolveSchedule({ ...base, actual_start_date: null, ramadan_length: 30 }, at("2027-02-20T12:00:00"));
    expect(s.phase).toBe("pre");
    expect(currentUnlockedDay(s)).toBe(0);
  });

  it("23:59 before Day 1 is pre-start, 00:00 is Day 1, then increments", () => {
    const c = { ...base, actual_start_date: "2027-02-08", ramadan_length: 30 };
    expect(resolveSchedule(c, at("2027-02-07T23:59:59")).phase).toBe("pre");
    const d1 = resolveSchedule(c, at("2027-02-08T00:00:00"));
    expect([d1.phase, d1.dayNumber]).toEqual(["during", 1]);
    expect(resolveSchedule(c, at("2027-02-08T23:59:59")).dayNumber).toBe(1);
    expect(resolveSchedule(c, at("2027-02-09T00:00:00")).dayNumber).toBe(2);
    expect(resolveSchedule(c, at("2027-02-10T00:00:00")).dayNumber).toBe(3);
  });

  it("30-day final date and completion", () => {
    const c = { ...base, actual_start_date: "2027-02-08", ramadan_length: 30 };
    const last = resolveSchedule(c, at("2027-03-09T10:00:00"));
    expect([last.endDate, last.dayNumber]).toEqual(["2027-03-09", 30]);
    expect(resolveSchedule(c, at("2027-03-10T00:00:00")).phase).toBe("post");
  });

  it("29-day final date and completion", () => {
    const c = { ...base, actual_start_date: "2027-02-08", ramadan_length: 29 };
    const last = resolveSchedule(c, at("2027-03-08T10:00:00"));
    expect([last.endDate, last.dayNumber]).toEqual(["2027-03-08", 29]);
    expect(resolveSchedule(c, at("2027-03-09T00:00:00")).phase).toBe("post");
  });
});

describe("clip links", () => {
  it("parses Day 1 and Day 2 Shorts", () => {
    expect(parseYouTubeId("https://youtube.com/shorts/PQLszZ75Yb0?si=zoEwOrzyOjJTPu5z")).toBe("PQLszZ75Yb0");
    expect(parseYouTubeId("https://youtube.com/shorts/00fGKsMMQB0?si=tgzsEYKG8-smajXy")).toBe("00fGKsMMQB0");
  });
});
