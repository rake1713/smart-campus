import type { Room, Booking } from "@/types";
import type { ReasonCode } from "@/lib/reasons";
import { checkAvailability, timeStringToMinutes, formatTime } from "@/lib/availability";

export const INVALID_DURATION_MESSAGE =
  "Duration must be a whole number of minutes greater than 0.";

export interface ContractInput {
  startTime: string;
  durationMinutes: number | string | null | undefined;
  roomBlocked: boolean;
  room: Room;
  bookings: Booking[];
  now: number;
}

export interface ContractResult {
  available: boolean;
  reasonCode: ReasonCode;
  message: string;
}

export type DurationValidation =
  | { ok: true; value: number }
  | { ok: false; reasonCode: ReasonCode; message: string };

export function validateDuration(
  durationMinutes: number | string | null | undefined
): DurationValidation {
  if (durationMinutes === null || durationMinutes === undefined || durationMinutes === "") {
    return { ok: false, reasonCode: "INVALID_DURATION", message: INVALID_DURATION_MESSAGE };
  }
  const value = typeof durationMinutes === "string" ? Number(durationMinutes) : durationMinutes;
  if (!Number.isFinite(value) || !Number.isInteger(value) || value <= 0) {
    return { ok: false, reasonCode: "INVALID_DURATION", message: INVALID_DURATION_MESSAGE };
  }
  return { ok: true, value };
}

export function checkContract(input: ContractInput): ContractResult {
  const { startTime, roomBlocked, room, bookings, now } = input;

  const duration = validateDuration(input.durationMinutes);
  if (!duration.ok) {
    return { available: false, reasonCode: duration.reasonCode, message: duration.message };
  }

  const start = timeStringToMinutes(startTime);
  const end = Number.isFinite(start) ? start + duration.value : Number.NaN;
  const effectiveRoom: Room = { ...room, isBlocked: roomBlocked };

  const outcome = checkAvailability({ start, end }, effectiveRoom, bookings, now);

  if (outcome.kind === "available") {
    return {
      available: true,
      reasonCode: outcome.reasonCode,
      message: `"${room.name}" is available from ${formatTime(start)} to ${formatTime(end)} (${duration.value} min).`,
    };
  }
  return { available: false, reasonCode: outcome.reasonCode, message: outcome.reason };
}
