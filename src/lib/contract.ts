import type { Room, Booking } from "@/types";
import type { ReasonCode } from "@/lib/reasons";
import { checkAvailability, formatTime } from "@/lib/availability";
import { validateDuration, validateStartTime } from "@/lib/validation";

// Core logic layer: validated input -> decision. Pure, no UI and no clock reads
// (the caller passes `now`).

export { INVALID_DURATION_MESSAGE, validateDuration } from "@/lib/validation";
export type { Validated as DurationValidation } from "@/lib/validation";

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

export function checkContract(input: ContractInput): ContractResult {
  const { roomBlocked, room, bookings, now } = input;

  const duration = validateDuration(input.durationMinutes);
  if (!duration.ok) {
    return { available: false, reasonCode: duration.reasonCode, message: duration.message };
  }
  const start = validateStartTime(input.startTime);
  if (!start.ok) {
    return { available: false, reasonCode: start.reasonCode, message: start.message };
  }

  const end = start.value + duration.value;
  const effectiveRoom: Room = { ...room, isBlocked: roomBlocked };
  const outcome = checkAvailability({ start: start.value, end }, effectiveRoom, bookings, now);

  if (outcome.kind === "available") {
    return {
      available: true,
      reasonCode: outcome.reasonCode,
      message: `"${room.name}" is available from ${formatTime(start.value)} to ${formatTime(end)} (${duration.value} min).`,
    };
  }
  return { available: false, reasonCode: outcome.reasonCode, message: outcome.reason };
}
