import { describe, expect, it } from "vitest";
import { missingOvernights } from "../income-shares-calculator";

describe("missingOvernights", () => {
  it("asks for overnights before showing a custom number", () => {
    expect(missingOvernights("custom", 0, 0)).toMatch(/overnights/);
    expect(missingOvernights("custom", 65, 300)).toBeNull();
    expect(missingOvernights("standard", 0, 0)).toBeNull();
    expect(missingOvernights("equal", 0, 0)).toBeNull();
  });
});
