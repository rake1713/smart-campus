import type { ExplainRequest, ExplainResponse, MockMode } from "./types";
import { isExplainRequest, isValidExplanation } from "./types";
import { mockAdapter } from "./mockAdapter";

const EXPLAIN_TIMEOUT_MS = 3000;

export function buildFallbackExplanation(req: ExplainRequest): string {
  const reasonText: Record<string, string> = {
    AVAILABLE: "the requested slot is free",
    INVALID_TIME: "one of the times entered is not valid",
    INVALID_DURATION: "the duration entered is not a whole number of minutes greater than 0",
    OUT_OF_RANGE: "the times fall outside the allowed 00:00–24:00 range",
    START_NOT_BEFORE_END: "the start time is not earlier than the end time",
    PAST_TIME: "the start time is not after the current time",
    TOO_LONG: "the booking would exceed the 120-minute maximum",
    ROOM_BLOCKED: "the room is currently blocked",
    OVERLAP: "the slot overlaps an existing booking",
  };
  const why = reasonText[req.reasonCode] ?? `the result was ${req.reasonCode}`;
  return `The status above stays the confirmed result: ${req.roomLabel} is ${
    req.isAvailable ? "available" : "not available"
  } because ${why}. This generated explanation could not be completed.`;
}

export async function explainAvailability(
  req: ExplainRequest,
  mode: MockMode = "normal"
): Promise<ExplainResponse> {
  if (!isExplainRequest(req)) {
    return { ok: false, error: "invalid_input" };
  }

  let result: ExplainResponse;
  try {
    result = await Promise.race([
      mockAdapter(req, mode),
      new Promise<ExplainResponse>((resolve) =>
        setTimeout(() => resolve({ ok: false, error: "timeout" }), EXPLAIN_TIMEOUT_MS)
      ),
    ]);
  } catch {
    return { ok: false, error: "provider_error" };
  }

  if (!result.ok) {
    return result;
  }
  if (!isValidExplanation(result.explanation)) {
    return { ok: false, error: "invalid_output" };
  }
  return result;
}

export type { ExplainRequest, ExplainResponse, MockMode } from "./types";
export { isExplainRequest, isValidExplanation, isValidReasonCode } from "./types";
export { SYSTEM_INSTRUCTION } from "./prompt";
