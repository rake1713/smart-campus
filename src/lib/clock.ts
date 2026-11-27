import { timeStringToMinutes } from "@/lib/availability";

// Test clock: if the optional "Test clock" field holds a valid HH:MM, the check uses
// it as "now" instead of the real time. Empty or invalid -> the real clock.
// The rules are the same, only the current time is replaced (clearly shown in the UI).
export function resolveNow(testClock: string, realNow: number): { now: number; isTest: boolean } {
  const t = timeStringToMinutes(testClock.trim());
  return Number.isFinite(t) ? { now: t, isTest: true } : { now: realNow, isTest: false };
}
