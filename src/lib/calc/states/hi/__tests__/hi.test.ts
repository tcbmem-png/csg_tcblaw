import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { calculateHi, hiNet, hiSelfTax, hiSheet } from "../calc";
import { HI_SHEET, hiFamilies } from "./sheet";

/** Read from the state's Table of Incomes (Appendix B, Rev. 3/2024): gross, net. */
const ROWS: readonly (readonly [number, number])[] = [
  [1570, 0],
  [2008, 0],
  [2248, 0],
  [2250, 0.2],
  [2262, 8.93],
  [2280, 22.03],
  [2300, 36.57],
  [2642, 285.38],
  [2643, 286.11],
  [2660, 298.48],
  [2678, 311.57],
  [3446, 868.95],
  [3480, 893.59],
  [3482, 894.96],
  [3500, 906.2],
  [3510, 912.45],
  [3714, 1039.84],
  [3732, 1051.08],
  [3750, 1062.33],
  [6394, 2705.12],
  [6400, 2708.85],
  [6430, 2727.48],
  [7332, 3287.62],
  [7360, 3305.01],
  [7396, 3327.37],
  [9744, 4739.05],
  [9760, 4748.67],
  [9780, 4760.69],
  [12156, 6188.66],
  [12200, 6215.11],
  [12220, 6227.13],
  [12960, 6712.44],
  [12980, 6725.55],
  [13000, 6738.66],
];
const p = (a: number, b: number, children: number, nightsB = 0, more: object = {}) =>
  calculateHi({ a: { gross: a }, b: { gross: b }, children, nightsB, ...more });

describe("Hawaii Table of Incomes", () => {
  it("rebuilds the printed rows to a cent", () => {
    for (const [gross, net] of ROWS) expect(Math.abs(hiNet(gross) - net)).toBeLessThan(0.011);
  });
  it("works out self-employment tax, § III.D", () => {
    /** 5,000 x .9235 x .153 is 706.48. Income tax is on 5,000 less 353.24. */
    const taxed = 5000 - 353.238875;
    const federal = (4807.5 + (taxed * 12 - 41775) * 0.22) / 12;
    /** State tax at 48,000 is 3,213.60; 8.25% above it. */
    const state = (3213.6 + (taxed * 12 - 48000) * 0.0825) / 12;
    expect(hiSelfTax(5000)).toBeCloseTo(706.47775 + federal + state, 2);
  });
});

describe("Child Support Guidelines Worksheet", () => {
  it("runs lines 1 to 17", () => {
    /** Net 2,709 and 906: 75% and 25%. SOLA 5,097 + 2,197 - 455 = 6,839 x 10%. */
    const r = p(3500, 6400, 1);
    expect(r.net).toEqual({ a: 906, b: 2709 });
    expect(r.percent).toEqual({ a: 25, b: 75 });
    expect(r.sola).toBeCloseTo(683.9, 2);
    expect(r).toMatchObject({ payer: "b", support: 854, kind: "sole" });
  });
  it("adds costs and credits the parent who pays, lines 5, 6, 15, 16", () => {
    const r = calculateHi({
      a: { gross: 3500, childCare: 600 },
      b: { gross: 6400, health: 100 },
      children: 1,
      nightsB: 0,
    });
    /** Need 1,155; SOLA 613.90; 75% of 1,768.90 is 1,326.675, less 100. */
    expect(r.support).toBe(1227);
  });
  it("caps the standard of living share at 30%, line 11", () => {
    expect([1, 2, 3, 4, 8].map((n) => p(3500, 6400, n).solaRate)).toEqual([10, 20, 30, 30, 30]);
  });
  it("orders at least $91 a child and no more than net income, §§ V.K, V.M", () => {
    expect(p(4000, 1500, 2).support).toBe(182);
    expect(p(0, 0, 1).support).toBe(91);
    const r = p(0, 2642, 2);
    expect(r.share.b).toBeGreaterThan(285.38);
    expect(r.support).toBe(285);
  });
  it("says when credits take it under the minimum", () => {
    const r = calculateHi({
      a: { gross: 4000 },
      b: { gross: 4000, health: 900 },
      children: 1,
      nightsB: 0,
    });
    expect(r.under).toBe(true);
  });
  it("adds untaxed income after tax and takes off spousal support, § II.B.3.a", () => {
    const r = calculateHi({
      a: { gross: 3500, untaxed: 500 },
      b: { gross: 6400, spousalPaid: 500 },
      children: 1,
      nightsB: 0,
    });
    expect(r.net).toEqual({ a: 1406, b: 2209 });
    expect(r.gross).toEqual({ a: 4000, b: 5900 });
  });
});

describe("Extensive Time-Sharing Worksheet", () => {
  it("halves the gap at equal time, lines 18 to 21", () => {
    /** Line 17: 285 and 854. */
    expect(p(3500, 6400, 1, 182.5)).toMatchObject({ kind: "equal", support: 285, payer: "b" });
    expect(p(5000, 5000, 2, 182.5).support).toBe(0);
  });
  it("uses the $91 minimum at equal time, line 18", () => {
    const r = p(1000, 6400, 1, 182.5);
    expect(r.support).toBe(Math.round((r.pays.b - 91) / 2));
  });
  it("steps down past 143 overnights, lines 22 to 29", () => {
    expect(p(3500, 6400, 1, 143).support).toBe(854);
    /** (854 - 285) / 40 x 17 is 241.83. */
    expect(p(3500, 6400, 1, 160)).toMatchObject({ kind: "extensive", support: 612, payer: "b" });
  });
  it("adds the two lines when the other parent would pay at equal time, line 25", () => {
    /** Parent B has fewer nights and less income: 285 + 285 over 40, x 17 is 242.25. */
    expect(p(6400, 3500, 1, 160)).toMatchObject({ support: 43, payer: "b" });
    expect(p(6400, 3500, 1, 180).payer).toBe("a");
  });
  it("sets split homes against each other, lines 30 to 35", () => {
    const r = p(3500, 6400, 3, 0, { splitA: 2 });
    const want = (r.pays.b / 3) * 2 - r.pays.a / 3;
    expect(r).toMatchObject({ kind: "split", payer: "b", support: Math.round(want) });
  });
  it("reverses when the parents trade places", () => {
    for (const n of [0, 120, 150, 175, 182.5]) {
      const one = p(3000, 8000, 2, n);
      const two = p(8000, 3000, 2, 365 - n);
      expect(two.support).toBe(one.support);
      expect(two.payer).toBe(one.payee);
    }
  });
});

describe("the Judiciary's Excel worksheets", () => {
  const families = hiFamilies();
  const signed = (r: { payer: string; support: number }) =>
    r.payer === "b" ? r.support : 0 - r.support;
  const off = (asSheet: boolean) =>
    families.flatMap((f, j) => {
      const gap = signed(calculateHi(f, asSheet)) - HI_SHEET[j];
      return gap === 0 ? [] : [{ j, gap }];
    });
  it("uses the same families and results as were run", () => {
    const hash = (s: string) => createHash("sha256").update(s).digest("hex").slice(0, 16);
    expect(hash(JSON.stringify(families))).toBe("1e4beeb8fcfafdc2");
    expect(hash(HI_SHEET.join(","))).toBe("357a14aa0285b0c8");
  });
  it("matches when worked its way, but for two", () => {
    /**
     * 82: at exactly $4,000 a month of self-employment income its tax steps skip a bracket, so it
     * charges no state tax. 232: it rounds the state tax steps to whole dollars.
     */
    expect(off(true)).toEqual([
      { j: 82, gap: 87 },
      { j: 232, gap: 1 },
    ]);
    /** Worked by the guidelines' text. */
    expect(400 - off(false).length).toBe(297);
  });
  it("differs from the guidelines' text only for the three reasons the page gives", () => {
    for (const { j, gap } of off(false)) {
      if (Math.abs(gap) < 2) continue;
      const why = hiSheet(families[j]);
      expect(why?.self || why?.line18 || why?.high, `family ${j}`).toBe(true);
    }
  });
});
