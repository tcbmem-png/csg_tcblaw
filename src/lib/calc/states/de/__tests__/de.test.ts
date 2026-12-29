import { describe, expect, it } from "vitest";
import { calculateDe, deSola, deTime } from "../calc";
import rows from "./fixtures.json";

/**
 * 80 made-up families run through the formulas in the Family Court's own calculator spreadsheet (Form 509, Rev. 2/26,
 * courts.delaware.gov) on December 29, 2026. Row: what went in, then lines 8, 13 total, 14, 18A, 23C and 24.
 */
const run = (f: number[], asState: boolean) => {
  const parent = (o: number) => ({
    gross: f[o] + f[o + 1] + f[o + 2],
    selfEmployment: f[o + 1],
    nontaxable: f[o + 2],
    pension: f[o + 3],
    deductions: f[o + 4],
    childCare: f[o + 5],
    tuition: f[o + 6],
    insurance: f[o + 7],
    otherChildren: f[o + 8] === 1,
    threeHouseholds: f[o + 9] === 1,
  });
  const r = calculateDe({
    a: parent(0),
    b: parent(10),
    withA: f[20],
    withB: f[21],
    shared: f[22],
    nights: f[23],
    asState,
  });
  const net = (k: "a" | "b") => Math.max(0, r.sides[k].net);
  return [
    r.parents.a.available,
    r.parents.b.available,
    r.need,
    r.primary.a,
    r.primary.b,
    r.sola.a,
    r.sola.b,
    r.sides.a.most,
    r.sides.b.most,
    net("a"),
    net("b"),
  ];
};

describe("Delaware against the court's spreadsheet", () => {
  it.each(rows as number[][][])("%j", (f, want) => {
    expect(run(f, true)).toEqual(want);
  });

  it("differs only where wages and self-employment pass $15,375 (Form 509i, line 3)", () => {
    const high = (f: number[], o: number) => f[o + 1] > 0 && f[o] + f[o + 1] > 15375;
    const off = (rows as number[][][]).filter(([f, want]) => run(f, false).join() !== want.join());
    expect(off).toHaveLength(11);
    expect(off.every(([f]) => high(f, 0) || high(f, 10))).toBe(true);
  });
});

describe("Delaware rules the spreadsheet leaves to the person using it", () => {
  const base = { a: { gross: 1700 }, b: { gross: 3000 }, withA: 0, shared: 0 };

  it("orders at least $160 for one child, $240 for more (Rule 506(a))", () => {
    expect(calculateDe({ ...base, withB: 1 }).support).toBe(160);
    expect(calculateDe({ ...base, withB: 2 }).support).toBe(240);
  });

  it("halves the minimum after 180 days in custody (Rule 506(c))", () => {
    expect(calculateDe({ ...base, withB: 1, incarcerated: true }).support).toBe(80);
  });

  it("orders nothing under $50 when children live in both homes (Rule 503(d)(5))", () => {
    const r = calculateDe({
      a: { gross: 4000 },
      b: { gross: 3900 },
      withA: 0,
      withB: 0,
      shared: 1,
    });
    expect(r.tooSmall).toBe(true);
    expect(r.support).toBe(0);
  });

  it("takes off what the children get on the parent's disability (Form 509i, line 1)", () => {
    const i = { a: { gross: 5000 }, b: { gross: 3000 }, withA: 0, withB: 1, shared: 0 };
    expect(calculateDe(i).support - calculateDe({ ...i, benefits: 200 }).support).toBe(200);
  });

  it("counts chosen retirement savings only up to 5% of gross income (Form 509i, line 4)", () => {
    const r = (savings: number) =>
      calculateDe({ ...base, a: { gross: 5000, savings }, withB: 1 }).parents.a.deductions;
    expect(r(100)).toBe(100);
    expect(r(900)).toBe(250);
  });

  it("reads the percent tables", () => {
    expect([1, 2, 3, 4, 5].map(deSola)).toEqual([12, 17, 21, 23, 25]);
    expect([79, 80, 124, 125, 163, 164].map(deTime)).toEqual([0, 10, 10, 30, 30, 0]);
  });
});
