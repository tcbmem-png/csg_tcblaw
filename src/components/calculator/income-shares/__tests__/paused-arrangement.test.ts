import { describe, expect, it } from "vitest";
import { pausedArrangement } from "../income-shares-calculator";

// These arrangements gave wrong numbers and are switched off until corrected.
describe("pausedArrangement", () => {
  it("switches off Florida equal time, and Florida custom when Parent A has most nights below the 73-night rule", () => {
    expect(pausedArrangement("FL", "equal", 0, 0)).toMatch(/being corrected/);
    expect(pausedArrangement("FL", "custom", 300, 65)).toMatch(/being corrected/);
    expect(pausedArrangement("FL", "custom", 0, 0)).toMatch(/overnights/);
  });

  it("keeps the Florida arrangements that calculate correctly", () => {
    expect(pausedArrangement("FL", "standard", 0, 0)).toBeNull();
    expect(pausedArrangement("FL", "custom", 182, 183)).toBeNull();
    expect(pausedArrangement("FL", "custom", 65, 300)).toBeNull();
  });

  it.each(["AR", "AL", "LA"])("switches off custom overnights in %s only", (code) => {
    expect(pausedArrangement(code, "custom", 80, 285)).toMatch(/being corrected/);
    expect(pausedArrangement(code, "standard", 0, 0)).toBeNull();
    expect(pausedArrangement(code, "equal", 0, 0)).toBeNull();
  });

  it("leaves Georgia alone", () => {
    for (const t of ["standard", "equal", "custom"] as const) {
      expect(pausedArrangement("GA", t, 300, 65)).toBeNull();
    }
  });
});
