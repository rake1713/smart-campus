import type { ReasonCode } from "@/lib/reasons";
import { timeStringToMinutes } from "@/lib/availability";

// Input validation layer: turns raw form values into numbers or a clear error.
// No booking rules here, only "is this input usable".

export const INVALID_DURATION_MESSAGE =
  "Duration must be a whole number of minutes greater than 0.";
export const INVALID_TIME_MESSAGE = "Please enter a valid start and end time.";

export type Validated<T> =
  | { ok: true; value: T }
  | { ok: false; reasonCode: ReasonCode; message: string };

export function validateDuration(
  durationMinutes: number | string | null | undefined
): Validated<number> {
  if (durationMinutes === null || durationMinutes === undefined || durationMinutes === "") {
    return { ok: false, reasonCode: "INVALID_DURATION", message: INVALID_DURATION_MESSAGE };
  }
  const value = typeof durationMinutes === "string" ? Number(durationMinutes) : durationMinutes;
  if (!Number.isFinite(value) || !Number.isInteger(value) || value <= 0) {
    return { ok: false, reasonCode: "INVALID_DURATION", message: INVALID_DURATION_MESSAGE };
  }
  return { ok: true, value };
}

export function validateStartTime(startTime: string | null | undefined): Validated<number> {
  const minutes = timeStringToMinutes(String(startTime ?? "").trim()); // trim like the low-code version
  if (!Number.isFinite(minutes)) {
    return { ok: false, reasonCode: "INVALID_TIME", message: INVALID_TIME_MESSAGE };
  }
  return { ok: true, value: minutes };
}
