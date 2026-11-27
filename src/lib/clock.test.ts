import { describe, it, expect } from "vitest";
import { resolveNow } from "@/lib/clock";

describe("test clock", () => {
  it("uses a valid HH:MM as now", () => {
    expect(resolveNow("14:00", 1290)).toEqual({ now: 840, isTest: true });
  });
  it.each(["", "  ", "25:00", "abc"])("falls back to the real clock for %j", (v) => {
    expect(resolveNow(v, 1290)).toEqual({ now: 1290, isTest: false });
  });
});
