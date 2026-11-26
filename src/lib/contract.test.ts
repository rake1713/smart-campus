import { describe, it, expect } from "vitest";
import { checkContract } from "@/lib/contract";
import type { Room, Booking } from "@/types";

const ROOM_R5: Room = {
  id: "R5",
  name: "Design Studio",
  building: "Knight Center",
  capacity: 18,
  isBlocked: false,
};

const R5_BOOKINGS: Booking[] = [
  { id: "B7", roomId: "R5", start: 660, end: 720, title: "UX Critique Session", bookedBy: "Prof. Lee" },
  { id: "B8", roomId: "R5", start: 1020, end: 1080, title: "Portfolio Review", bookedBy: "Prof. Lee" },
];

const NOW = 840; // 14:00

function run(startTime: string, durationMinutes: number, roomBlocked = false) {
  return checkContract({
    startTime,
    durationMinutes,
    roomBlocked,
    room: ROOM_R5,
    bookings: R5_BOOKINGS,
    now: NOW,
  });
}

describe("checkContract shared tests (room R5 Design Studio, now = 14:00)", () => {
  it("T1 15:00/60 -> AVAILABLE (free slot between bookings)", () => {
    const result = run("15:00", 60);
    expect(result).toMatchObject({ available: true, reasonCode: "AVAILABLE" });
  });

  it("T2 17:30/60 -> OVERLAP (17:00–18:00 booking)", () => {
    const result = run("17:30", 60);
    expect(result.available).toBe(false);
    expect(result.reasonCode).toBe("OVERLAP");
  });

  it("T3 15:00/60 with room blocked -> ROOM_BLOCKED", () => {
    const result = run("15:00", 60, true);
    expect(result.available).toBe(false);
    expect(result.reasonCode).toBe("ROOM_BLOCKED");
  });

  it("T4 15:00/0 -> INVALID_DURATION", () => {
    const result = run("15:00", 0);
    expect(result.available).toBe(false);
    expect(result.reasonCode).toBe("INVALID_DURATION");
    expect(result.message).toBe(
      "Duration must be a whole number of minutes greater than 0."
    );
  });

  it("T5 15:00/121 -> TOO_LONG", () => {
    const result = run("15:00", 121);
    expect(result.available).toBe(false);
    expect(result.reasonCode).toBe("TOO_LONG");
  });

  it("T6 10:00/60 -> PAST_TIME (before now = 14:00)", () => {
    const result = run("10:00", 60);
    expect(result.available).toBe(false);
    expect(result.reasonCode).toBe("PAST_TIME");
  });

  it("T7 16:00/60 -> AVAILABLE (touching 17:00 endpoint)", () => {
    const result = run("16:00", 60);
    expect(result).toMatchObject({ available: true, reasonCode: "AVAILABLE" });
  });

  it("T8 bookings array deep-equals its snapshot after T1–T7 (no mutation)", () => {
    const bookingsSnapshot = structuredClone(R5_BOOKINGS);
    const roomSnapshot = structuredClone(ROOM_R5);
    run("15:00", 60);
    run("17:30", 60);
    run("15:00", 60, true);
    run("15:00", 0);
    run("15:00", 121);
    run("10:00", 60);
    run("16:00", 60);
    expect(R5_BOOKINGS).toEqual(bookingsSnapshot);
    expect(ROOM_R5).toEqual(roomSnapshot);
  });
});

describe("validateDuration edge cases (AC6)", () => {
  it("rejects empty input", () => {
    const result = run("15:00", "" as unknown as number);
    expect(result.reasonCode).toBe("INVALID_DURATION");
  });

  it("rejects non-integer input", () => {
    const result = run("15:00", 30.5);
    expect(result.reasonCode).toBe("INVALID_DURATION");
  });

  it("rejects negative input", () => {
    const result = run("15:00", -10);
    expect(result.reasonCode).toBe("INVALID_DURATION");
  });
});
