import { describe, it, expect } from "vitest";
import {
  explainAvailability,
  buildFallbackExplanation,
  isExplainRequest,
  isValidExplanation,
} from "@/lib/explain";
import { buildExplainPrompt } from "@/lib/explain/mockAdapter";
import type { ExplainRequest } from "@/lib/explain";

const baseRequest: ExplainRequest = {
  roomLabel: "Theta Hall 101",
  start: "10:00",
  end: "11:00",
  isAvailable: false,
  reasonCode: "OVERLAP",
};

describe("isExplainRequest", () => {
  it("accepts a valid request", () => {
    expect(isExplainRequest(baseRequest)).toBe(true);
  });

  it("rejects an empty room label", () => {
    expect(isExplainRequest({ ...baseRequest, roomLabel: "" })).toBe(false);
  });

  it("rejects a room label longer than 60 chars", () => {
    expect(isExplainRequest({ ...baseRequest, roomLabel: "R".repeat(61) })).toBe(false);
  });

  it("rejects times not in HH:MM format", () => {
    expect(isExplainRequest({ ...baseRequest, start: "9:00" })).toBe(false);
    expect(isExplainRequest({ ...baseRequest, end: "25:00" })).toBe(false);
  });

  it("rejects an unknown reasonCode", () => {
    expect(isExplainRequest({ ...baseRequest, reasonCode: "SOMETHING_ELSE" })).toBe(false);
  });

  it("rejects when isAvailable does not match reasonCode", () => {
    expect(isExplainRequest({ ...baseRequest, isAvailable: true })).toBe(false);
  });
});

describe("isValidExplanation", () => {
  it("accepts plain text up to 300 chars and at most two sentences", () => {
    expect(isValidExplanation("Room is busy. Try a later slot.")).toBe(true);
  });

  it("rejects empty text", () => {
    expect(isValidExplanation("")).toBe(false);
  });

  it("rejects text over 300 chars", () => {
    expect(isValidExplanation("a".repeat(301))).toBe(false);
  });

  it("rejects more than two sentences", () => {
    expect(isValidExplanation("One. Two. Three.")).toBe(false);
  });

  it("rejects HTML", () => {
    expect(isValidExplanation("<b>bold</b> claim")).toBe(false);
  });

  it("rejects markdown", () => {
    expect(isValidExplanation("**bold** claim")).toBe(false);
    expect(isValidExplanation("__bold__ claim")).toBe(false);
    expect(isValidExplanation("# Title")).toBe(false);
    expect(isValidExplanation("see [a](b) here")).toBe(false);
    expect(isValidExplanation("run `code` now")).toBe(false);
  });

  it("accepts plain text containing ~ or # outside markdown constructs", () => {
    expect(isValidExplanation("Arrive ~3 PM for the slot. It is free.")).toBe(true);
    expect(isValidExplanation("Room #12 is free. No conflicts apply.")).toBe(true);
  });
});

describe("explainAvailability", () => {
  it("returns a mock-labeled explanation in normal mode", async () => {
    const result = await explainAvailability(baseRequest, "normal");
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.explanation.startsWith("[MOCK]")).toBe(true);
    }
  });

  it("does not include booking titles or bookedBy names", async () => {
    const result = await explainAvailability(baseRequest, "normal");
    if (result.ok) {
      expect(result.explanation.toLowerCase()).not.toContain("title");
      expect(result.explanation).not.toMatch(/Prof\.|Dr\./);
    }
    const prompt = buildExplainPrompt(baseRequest);
    expect(prompt).not.toContain("bookedBy");
  });

  it("returns a timeout failure in slow mode", async () => {
    const result = await explainAvailability(baseRequest, "slow");
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toBe("timeout");
  });

  it("returns a provider failure in error mode", async () => {
    const result = await explainAvailability(baseRequest, "error");
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toBe("provider_error");
  });

  it("returns a missing-key failure in missing_key mode", async () => {
    const result = await explainAvailability(baseRequest, "missing_key");
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toBe("missing_key");
  });

  it("rejects invalid input before reaching the adapter", async () => {
    const result = await explainAvailability(
      { ...baseRequest, roomLabel: "" },
      "normal"
    );
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toBe("invalid_input");
  });

  it("rejects invalid output from the adapter", async () => {
    const result = await explainAvailability(
      { ...baseRequest, reasonCode: "NOT_A_CODE" as ExplainRequest["reasonCode"] },
      "normal"
    );
    expect(result.ok).toBe(false);
  });
});

describe("buildFallbackExplanation", () => {
  it("mentions the room and reason without changing the status", () => {
    const text = buildFallbackExplanation(baseRequest);
    expect(text).toContain("Theta Hall 101");
    expect(text).toContain("overlaps an existing booking");
    expect(text).toContain("confirmed result");
  });

  it("handles an available result", () => {
    const text = buildFallbackExplanation({
      ...baseRequest,
      isAvailable: true,
      reasonCode: "AVAILABLE",
    });
    expect(text).toContain("available");
  });
});
