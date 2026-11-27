import { describe, it, expect } from "vitest";
import pkg from "../../package.json";

// F11: no backend / data-store client in runtime dependencies (AGENTS.md constraint).
describe("dependency policy", () => {
  it("has no Supabase or other data-store client at runtime", () => {
    const deps = Object.keys(pkg.dependencies ?? {});
    expect(deps.some((d) => /supabase|firebase|mongodb|pg$/.test(d))).toBe(false);
  });
});
