import { describe, expect, it } from "vitest";
import { calculateOk, okCashLimit, okFactor, okSchedule } from "../calc";
import { OK_SCHEDULE } from "../scale";
import rows from "./fixtures.json";

/**
 * 120 made-up families run through the formulas in Human Services' own spreadsheet (Child Support Computation, May 1,
 * 2025, oklahoma.gov) on December 29, 2026. Row: what went in, then lines 3, 4, 5, 7, and lines 18, 24a, 24b, 24c and 25
 * with each parent paying.
 */
const run = (f: number[]) => {
  const parent = (o: number) => ({
    gross: f[o] + f[o + 1],
    selfEmployment: f[o + 1],
    childBenefits: f[o + 2],
    alimony: f[o + 3],
    debt: f[o + 4],
    otherSupport: f[o + 5],
    otherChildren: f[o + 6],
    childCare: f[o + 7],
    insurance: f[o + 8],
    medical: f[o + 9],
    travel: f[o + 10],
  });
  const r = calculateOk({
    a: parent(2),
    b: parent(13),
    children: f[0],
    nightsA: f[1],
    uninsured: f[24],
    soonerCare: ([undefined, "a", "b", "other"] as const)[f[25]],
  });
  const side = (w: "a" | "b") => {
    const s = r.sides[w];
    return [s.line18, s.support, s.cashPart, s.medicalPart, s.total];
  };
  return [
    r.parents.a.adjusted,
    r.parents.b.adjusted,
    r.share.a,
    r.schedule,
    r.line7.a,
    r.line7.b,
    ...side("a"),
    ...side("b"),
  ].map((n) => Number(n.toFixed(4)));
};

describe("Oklahoma against the state's spreadsheet", () => {
  it.each(rows as number[][][])("%j", (f, want) => {
    expect(run(f).map((n) => n + 0)).toEqual(want);
  });
});

describe("Oklahoma tables", () => {
  it("reads the schedule at or just under the income (43 O.S. § 119)", () => {
    expect(OK_SCHEDULE).toHaveLength(290);
    expect(okSchedule(0, 1)).toBe(50);
    expect(okSchedule(649.99, 6)).toBe(50);
    expect(okSchedule(4049, 2)).toBe(837);
    expect(okSchedule(15000, 6)).toBe(2955);
    expect(okSchedule(40000, 1)).toBe(1372);
  });

  it("steps the parenting time factor (43 O.S. § 118E)", () => {
    expect([120, 121, 131, 132, 143, 144, 182].map(okFactor)).toEqual([
      0, 2, 2, 1.75, 1.75, 1.5, 1.5,
    ]);
  });

  it("adds $1,375 for each child past seven to the cash medical limit", () => {
    expect([1, 7, 9].map(okCashLimit)).toEqual([5288, 13538, 16288]);
  });

  it("charges the parent with fewer overnights when time is not shared", () => {
    const r = calculateOk({ a: { gross: 3000 }, b: { gross: 5000 }, children: 2, nightsA: 300 });
    expect(r.payer).toBe("b");
    expect(r.support).toBe(814.38);
  });
});
