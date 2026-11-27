import { describe, it, expect } from "vitest";
import { checkContract } from "@/lib/contract";
import { validateStartTime, validateDuration } from "@/lib/validation";
import { formatTime, minutesToTimeString } from "@/lib/availability";
import { isExplainRequest } from "@/lib/explain/types";
import type { Room, Booking } from "@/types";
import { defaultStartTime } from "@/lib/defaults";

// Verification of the agentic review findings (A6 Task 05).
const R5: Room = { id: "R5", name: "Design Studio", building: "Knight Center", capacity: 18, isBlocked: false };
const BOOKINGS: Booking[] = [
  { id: "B7", roomId: "R5", start: 660, end: 720, title: "UX Critique Session", bookedBy: "Prof. Lee" },
  { id: "B8", roomId: "R5", start: 1020, end: 1080, title: "Portfolio Review", bookedBy: "Prof. Lee" },
];
const run = (startTime: string, d: number | string, now = 840) =>
  checkContract({ startTime, durationMinutes: d, roomBlocked: false, room: R5, bookings: BOOKINGS, now });

describe("F1 midnight end time", () => {
  it("formatTime(1440) is 12:00 AM, not 12:00 PM", () => {
    expect(formatTime(1440)).toBe("12:00 AM");
  });
  it("23:00 + 60 message ends at 12:00 AM", () => {
    expect(run("23:00", 60).message).toContain("from 11:00 PM to 12:00 AM");
  });
});

describe("F2 strict HH:MM start time", () => {
  it.each([":", "15:", ":30", "9:5", "1e1:00", "9:30"])("rejects %j as INVALID_TIME", (t) => {
    expect(validateStartTime(t)).toMatchObject({ ok: false, reasonCode: "INVALID_TIME" });
    expect(run(t, 60).reasonCode).toBe("INVALID_TIME");
  });
});

describe("F3 default start time late in the evening", () => {
  it.each([1390, 1410, 1420, 1439])("now=%i gives a valid HH:MM default", (now) => {
    const t = defaultStartTime(now);
    expect(validateStartTime(t).ok).toBe(true);
  });
  it("normal case keeps the next half hour + 30 min", () => {
    expect(defaultStartTime(840)).toBe("14:30");
    expect(defaultStartTime(845)).toBe("15:00");
  });
});

describe("F5 explain request with INVALID_DURATION (not fixed, documented)", () => {
  it("is still rejected by isExplainRequest", () => {
    expect(
      isExplainRequest({ roomLabel: "Design Studio", start: "15:00", end: "15:00", isAvailable: false, reasonCode: "INVALID_DURATION" })
    ).toBe(false);
  });
});

describe("F9 duration number forms (confirmed, same in low-code, not fixed)", () => {
  it("1e2 is accepted as 100", () => {
    expect(validateDuration("1e2")).toEqual({ ok: true, value: 100 });
  });
});

describe("F12 missing contract cases", () => {
  it("T2 message names the conflicting booking", () => {
    expect(run("17:30", 60).message).toContain("Portfolio Review");
  });
  it("23:30 + 60 is OUT_OF_RANGE", () => {
    expect(run("23:30", 60).reasonCode).toBe("OUT_OF_RANGE");
  });
  it("string duration from the form works", () => {
    expect(run("15:00", "60").reasonCode).toBe("AVAILABLE");
  });
  it("empty start time is INVALID_TIME", () => {
    expect(run("", 60).reasonCode).toBe("INVALID_TIME");
  });
  it("boundary 120 allowed (15:00-17:00 touches B8), 121 too long", () => {
    expect(run("15:00", 120).reasonCode).toBe("AVAILABLE");
    expect(run("15:00", 121).reasonCode).toBe("TOO_LONG");
  });
});

describe("helper check", () => {
  it("minutesToTimeString(1440) is 24:00 (input cannot show it)", () => {
    expect(minutesToTimeString(1440)).toBe("24:00");
  });
});

describe("F2 same as low-code: surrounding spaces are trimmed", () => {
  it('" 15:00 " is accepted as 15:00', () => {
    expect(validateStartTime(" 15:00 ")).toEqual({ ok: true, value: 900 });
  });
});
