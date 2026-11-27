import { minutesToTimeString } from "@/lib/availability";

const LAST_MINUTE = 23 * 60 + 59;

// Default value for the start time input: next half hour + 30 minutes,
// but never later than 23:59 (a time input cannot show 24:00 or 24:30).
export function defaultStartTime(now: number): string {
  return minutesToTimeString(Math.min(Math.ceil(now / 30) * 30 + 30, LAST_MINUTE));
}
