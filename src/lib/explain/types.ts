export type MockMode = "normal" | "slow" | "error" | "missing_key";

export interface ExplainRequest {
  roomLabel: string;
  start: string;
  end: string;
  isAvailable: boolean;
  reasonCode: string;
}

export type ExplainResponse =
  | { ok: true; explanation: string }
  | { ok: false; error: "missing_key" | "provider_error" | "timeout" | "invalid_input" | "invalid_output" };

export type FallbackReasonCode =
  | "AVAILABLE"
  | "INVALID_TIME"
  | "OUT_OF_RANGE"
  | "START_NOT_BEFORE_END"
  | "PAST_TIME"
  | "TOO_LONG"
  | "ROOM_BLOCKED"
  | "OVERLAP";

export function isValidReasonCode(code: string): code is FallbackReasonCode {
  return [
    "AVAILABLE",
    "INVALID_TIME",
    "OUT_OF_RANGE",
    "START_NOT_BEFORE_END",
    "PAST_TIME",
    "TOO_LONG",
    "ROOM_BLOCKED",
    "OVERLAP",
  ].includes(code);
}

export function isExplainRequest(value: unknown): value is ExplainRequest {
  if (typeof value !== "object" || value === null) return false;
  const r = value as Record<string, unknown>;
  return (
    typeof r.roomLabel === "string" &&
    r.roomLabel.length > 0 &&
    r.roomLabel.length <= 60 &&
    typeof r.start === "string" &&
    typeof r.end === "string" &&
    /^([01]\d|2[0-3]):[0-5]\d$/.test(r.start) &&
    /^([01]\d|2[0-3]):[0-5]\d$/.test(r.end) &&
    typeof r.reasonCode === "string" &&
    isValidReasonCode(r.reasonCode) &&
    typeof r.isAvailable === "boolean" &&
    r.isAvailable === (r.reasonCode === "AVAILABLE")
  );
}

export function isValidExplanation(value: unknown): value is string {
  if (typeof value !== "string") return false;
  if (value.length === 0 || value.length > 300) return false;
  if (/<\/?[a-z][\s\S]*>/i.test(value)) return false;
  if (/\*\*[^*]+\*\*|__[^_]+__/.test(value)) return false;
  if (/`[^`]+`/.test(value)) return false;
  if (/^#{1,6}\s/m.test(value)) return false;
  if (/\[[^\]]+\]\([^)]+\)/.test(value)) return false;
  const sentences = value.split(/[.!?]+/).filter((s) => s.trim().length > 0);
  return sentences.length <= 2;
}
