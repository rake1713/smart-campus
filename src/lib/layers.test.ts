import { describe, it, expect } from "vitest";
import { validateDuration, validateStartTime } from "@/lib/validation";
import { toResultView } from "@/lib/present";

describe("validation layer", () => {
  it("accepts a whole positive duration given as text", () => {
    expect(validateDuration("120")).toEqual({ ok: true, value: 120 });
  });
  it.each(["", "0", "-5", "1.5", "abc", null, undefined])("rejects duration %s", (d) => {
    expect(validateDuration(d as string)).toMatchObject({ ok: false, reasonCode: "INVALID_DURATION" });
  });
  it("parses a valid HH:MM start time", () => {
    expect(validateStartTime("15:30")).toEqual({ ok: true, value: 930 });
  });
  it.each(["", "25:00", "12:60", "<b>x</b>", null])("rejects start time %s", (t) => {
    expect(validateStartTime(t as string)).toMatchObject({ ok: false, reasonCode: "INVALID_TIME" });
  });
});

describe("output layer", () => {
  it("maps an available result to a success view", () => {
    const v = toResultView({ available: true, reasonCode: "AVAILABLE", message: "ok" });
    expect(v).toEqual({ heading: "Available", tone: "success", message: "ok", codeLine: "Reason code: AVAILABLE" });
  });
  it("maps an unavailable result to an error view and keeps the message", () => {
    const v = toResultView({ available: false, reasonCode: "OVERLAP", message: "Overlaps" });
    expect(v.heading).toBe("Unavailable");
    expect(v.tone).toBe("error");
    expect(v.message).toBe("Overlaps");
  });
});
