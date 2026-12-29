import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync } from "node:fs";

// A route file named xx_.how-it-works.income nests under xx_.how-it-works, which
// has no outlet, so the income page never renders. The underscore un-nests it.
describe("income pages", () => {
  const dir = new URL("../routes/", import.meta.url);
  const files = readdirSync(dir).filter((f) => f.endsWith("income.tsx"));
  it("stand on their own for every state", () => {
    expect(files.length).toBeGreaterThanOrEqual(9);
    for (const f of files) {
      expect(f).toMatch(/^[a-z]{2}_\.how-it-works_\.income\.tsx$/);
      expect(readFileSync(new URL(f, dir), "utf8")).toContain("/how-it-works_/income");
    }
  });
});
