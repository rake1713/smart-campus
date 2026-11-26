import type { ExplainRequest, ExplainResponse, MockMode } from "./types";
import { SYSTEM_INSTRUCTION } from "./prompt";

export const PROMPT_HEADER = "Explain this availability result:";

function buildMockText(req: ExplainRequest): string {
  const { roomLabel, start, end, isAvailable, reasonCode } = req;
  if (isAvailable) {
    return `${roomLabel} is free from ${start} to ${end}. No booking conflicts or restrictions apply for that time.`;
  }
  switch (reasonCode) {
    case "INVALID_TIME":
      return `${roomLabel} could not be checked because one of the times is not a valid HH:MM value. Enter both times again to get a result.`;
    case "INVALID_DURATION":
      return `The requested slot for ${roomLabel} could not be checked because the duration is not a whole number of minutes greater than 0. Enter a duration in whole minutes.`;
    case "OUT_OF_RANGE":
      return `${roomLabel} cannot be booked from ${start} to ${end} because times must fall within the day, from 00:00 to 24:00. Adjust the times to stay inside that range.`;
    case "START_NOT_BEFORE_END":
      return `The requested slot for ${roomLabel} is invalid because the start time is not earlier than the end time. Set an end time after the start time.`;
    case "PAST_TIME":
      return `${roomLabel} cannot be booked from ${start} because the start time is not after the current time. Choose a start time later in the day.`;
    case "TOO_LONG":
      return `The requested slot for ${roomLabel} from ${start} to ${end} is longer than the 120-minute maximum. Split the request into shorter slots.`;
    case "ROOM_BLOCKED":
      return `${roomLabel} is currently blocked and cannot be booked from ${start} to ${end} or at any other time today.`;
    case "OVERLAP":
      return `${roomLabel} is already booked during part of ${start} to ${end}. Touching endpoints are allowed, but this slot overlaps an existing booking.`;
    default:
      return `The result for ${roomLabel} from ${start} to ${end} is: ${reasonCode}.`;
  }
}

export function buildExplainPrompt(req: ExplainRequest): string {
  return [
    PROMPT_HEADER,
    JSON.stringify(req),
    SYSTEM_INSTRUCTION,
  ].join(" ");
}

export async function mockAdapter(req: ExplainRequest, mode: MockMode): Promise<ExplainResponse> {
  const prompt = buildExplainPrompt(req);

  if (mode === "missing_key") {
    return { ok: false, error: "missing_key" };
  }
  if (mode === "error") {
    return { ok: false, error: "provider_error" };
  }
  if (mode === "slow") {
    await new Promise((resolve) => setTimeout(resolve, 5000));
    return { ok: true, explanation: `[MOCK IGNORED: ${prompt}]` };
  }

  await new Promise((resolve) => setTimeout(resolve, 300));
  const explanation = `[MOCK] ${buildMockText(req)}`;
  return { ok: true, explanation };
}
