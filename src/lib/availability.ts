import type { Room, Booking, Interval, CheckOutcome } from "@/types";
import { MINUTES_PER_DAY, MAX_BOOKING_MINUTES } from "@/types";

export function intervalsOverlap(a: Interval, b: Interval): boolean {
  return a.start < b.end && a.end > b.start;
}

export function checkAvailability(
  interval: Interval,
  room: Room,
  roomBookings: Booking[],
  currentTime: number
): CheckOutcome {
  const { start, end } = interval;

  if (!Number.isFinite(start) || !Number.isFinite(end)) {
    return {
      kind: "unavailable",
      reason: "Please enter a valid start and end time.",
      reasonCode: "INVALID_TIME",
    };
  }

  if (start < 0) {
    return {
      kind: "unavailable",
      reason: "Start time cannot be before 00:00.",
      reasonCode: "OUT_OF_RANGE",
    };
  }
  if (end > MINUTES_PER_DAY) {
    return {
      kind: "unavailable",
      reason: "End time cannot be after 24:00.",
      reasonCode: "OUT_OF_RANGE",
    };
  }
  if (start >= end) {
    return {
      kind: "unavailable",
      reason: "Start time must be earlier than end time.",
      reasonCode: "START_NOT_BEFORE_END",
    };
  }

  if (start <= currentTime) {
    return {
      kind: "unavailable",
      reason: "Start time must be after the current time.",
      reasonCode: "PAST_TIME",
    };
  }

  const duration = end - start;
  if (duration >MAX_BOOKING_MINUTES) {
    return {
      kind: "unavailable",
      reason: `Booking is ${duration} minutes long. Maximum allowed is ${MAX_BOOKING_MINUTES} minutes (2 hours).`,
      reasonCode: "TOO_LONG",
    };
  }

  if (room.isBlocked) {
    return {
      kind: "unavailable",
      reason: `"${room.name}" is currently blocked and cannot be booked.`,
      reasonCode: "ROOM_BLOCKED",
    };
  }

  const c = roomBookings.find((b) => intervalsOverlap(interval, b));
  if (c) {
    return {
      kind: "unavailable",
      reason: `Overlaps with "${c.title}" (${formatTime(c.start)}–${formatTime(c.end)}). Touching endpoints are allowed, but this interval conflicts.`,
      reasonCode: "OVERLAP",
    };
  }

  return { kind: "available", reasonCode: "AVAILABLE" };
}

export function timeStringToMinutes(time: string): number {
  const parts = time.split(":");
  if (parts.length !== 2) return NaN;
  const [h, m] = parts.map(Number);
  if (!Number.isInteger(h) || !Number.isInteger(m) || h < 0 || h > 23 || m < 0 || m > 59) {
    return NaN;
  }
  return h * 60 + m;
}

function toHourMin(minutes: number): { h: number; m: number } {
  return { h: Math.floor(minutes / 60), m: minutes % 60 };
}

// 24:00 (end of day) is shown as midnight, i.e. 12:00 AM, not 12:00 PM.
function to12h(h: number): { displayH: number; period: "AM" | "PM" } {
  const h24 = h % 24;
  return { displayH: h24 % 12 === 0 ? 12 : h24 % 12, period: h24 >= 12 ? "PM" : "AM" };
}

export function minutesToTimeString(minutes: number): string {
  const { h, m } = toHourMin(minutes);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function formatTime(minutes: number): string {
  const { h, m } = toHourMin(minutes);
  const { displayH, period } = to12h(h);
  return `${displayH}:${String(m).padStart(2, "0")} ${period}`;
}

export function formatTimeShort(minutes: number): string {
  const { h } = toHourMin(minutes);
  const { displayH, period } = to12h(h);
  return `${displayH} ${period}`;
}