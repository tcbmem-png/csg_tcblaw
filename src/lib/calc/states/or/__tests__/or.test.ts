import { describe, expect, it } from "vitest";
import fixtures from "../fixtures.json";
import {
  calculateOr,
  orCreditPercent,
  orIncome,
  orScale,
  type OrInputs,
  type OrParent,
} from "../calc";
import { OR_SCALE } from "../scale";

type Case = Record<string, number | undefined>;
const parent = (c: Case, w: "a" | "b"): OrParent => ({
  gross: c[w],
  spousalIn: c[`si${w}`],
  spousalOut: c[`so${w}`],
  unionDues: c[`ud${w}`],
  ownCoverage: c[`oc${w}`],
  otherChildren: c[`j${w}`],
  childCare: c[`cc${w}`],
  covers: c[`p${w}`] !== undefined,
  premium: c[`p${w}`],
  benefits: c[`b${w}`],
});
const inputs = (c: Case): OrInputs => ({
  a: parent(c, "a"),
  b: parent(c, "b"),
  children: c.k ?? 1,
  nightsWithA: c.n ?? 0,
});

describe("Oregon, against the state's calculator, version 3.6.13, December 29, 2026", () => {
  it.each(fixtures.map((f, i) => [i, f] as const))("family %i", (_, f) => {
    const r = calculateOr(inputs(f.in as Case));
    const by = (n: number) => [r.payer === "a" ? n : 0, r.payer === "b" ? n : 0];
    expect(by(r.cash)).toEqual(f.cash);
    expect(by(r.cashMedical)).toEqual(f.med);
  });
});

describe("Oregon rules", () => {
  it("holds the July 2026 scale (137-050-0725)", () => {
    expect(OR_SCALE).toHaveLength(581);
    expect(OR_SCALE.every((row) => row.length === 10)).toBe(true);
    expect(orScale(1000, 1)).toBe(50);
    expect(orScale(1001, 1)).toBe(65);
    expect(orScale(8000, 2)).toBe(1363);
    expect(orScale(30000, 10)).toBe(5578);
    expect(orScale(90000, 1)).toBe(1987);
  });
  it("credits nights on the curve (137-050-0730)", () => {
    expect(orCreditPercent(0)).toBe(0);
    expect(orCreditPercent(182.5)).toBe(50);
    expect(orCreditPercent(365)).toBe(100);
  });
  it("deducts other children from the scale (137-050-0720)", () => {
    const n = orIncome({ gross: 5000, otherChildren: 1 }, 1);
    expect(n.otherChildren).toBe(orScale(5000, 2) / 2);
  });
  it("leaves out the $100 minimum for an exception (137-050-0755)", () => {
    const base = { a: { gross: 1500 }, b: { gross: 1500 }, children: 1, nightsWithA: 100 };
    expect(calculateOr(base).total).toBe(100);
    expect(calculateOr({ ...base, minimumExcepted: true }).total).toBe(0);
  });
  it("counts a low-income parent's coverage only when free (137-050-0750(6))", () => {
    const run = (premium: number) =>
      calculateOr({
        a: { gross: 5000 },
        b: { gross: 2000, covers: true, premium },
        children: 1,
        nightsWithA: 0,
      });
    expect(run(150)).toMatchObject({ covered: false, notOrdered: true, cashMedical: 200 });
    expect(run(0)).toMatchObject({ covered: true, notOrdered: false, cashMedical: 0 });
  });
  it("asks nothing of empty input", () => {
    expect(calculateOr({ a: {}, b: {}, children: 1, nightsWithA: 0 }).total).toBe(0);
  });
});
