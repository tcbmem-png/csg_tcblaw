import { describe, expect, it } from "vitest";
import fixtures from "../fixtures.json";
import { calculateIn, inBasic, IN_LATER, type InInputs } from "../calc";
import { IN_SCHEDULE } from "../scale";

const run = (i: Partial<InInputs>) =>
  calculateIn({ a: {}, b: {}, children: 1, with: "b", nights: 0, ...i });
const gross = (a: number, b: number) => ({ a: { gross: a }, b: { gross: b } });

type Family = (number | number[])[];

/** By Parent A's gross: the courts' combined income and amount, then this page's. */
const BELOW_ZERO: Record<string, number[]> = {
  "512.78": [359.63, 158, 370.63, 156],
  "369.88": [342.29, 58, 345.51, 59],
};

/** Children; then pairs for Parents A and B: gross, later children, prior orders, prior duty,
 * maintenance, child care, insurance; A's nights by child; who pays controlled expenses at equal nights
 * (1 is A); then combined income, basic support, each parent's credit, who the calculator counts from,
 * and its amount, below zero when support runs the other way. */
describe("Indiana, against the courts' calculator, December 29, 2026", () => {
  it.each((fixtures as Family[]).map((f, i) => [i, f] as const))("family %i", (_, f) => {
    const n = f as number[];
    const side = (k: number) => ({
      gross: n[1 + k],
      laterChildren: n[3 + k],
      priorOrders: n[5 + k],
      priorDuty: n[7 + k],
      maintenance: n[9 + k],
      childCare: n[11 + k],
      insurance: n[13 + k],
    });
    const [controlled, combined, basic, creditA, creditB] = n.slice(16);
    const amount = n[22];
    const r = calculateIn({
      a: side(0),
      b: side(1),
      children: n[0],
      with: controlled === 1 ? "a" : "b",
      nights: f[15],
    });
    // Two of the 50: one parent's deductions are more than that parent's income. The courts' calculator
    // carries the income below zero, which lowers the combined income; this page stops at zero.
    const raw = [0, 1].map((k) => {
      const x = side(k);
      return (
        x.gross * (1 - IN_LATER[x.laterChildren]) - x.priorOrders - x.priorDuty - x.maintenance
      );
    });
    const below = Math.min(0, raw[0]) + Math.min(0, raw[1]);
    if (below < 0) {
      expect(combined).toBeCloseTo(r.combined + below, 2);
      expect([combined, amount, Number(r.combined.toFixed(2)), r.award]).toEqual(
        BELOW_ZERO[String(n[1])],
      );
      expect(r.incomeBelowZero).toBe(true);
      return;
    }
    expect(r.incomeBelowZero).toBe(false);
    expect(r.combined).toBeCloseTo(combined, 2);
    expect(r.basic).toBe(basic);
    expect(r.credit).toBeCloseTo(controlled === 1 ? creditB : creditA, 2);
    // The calculator turns a negative amount around and names the parent who pays.
    const from = r.nonCustodial === "a" ? 1 : 2;
    const signed = r.payer === null || r.payer === r.nonCustodial ? r.award : -r.award;
    expect(signed).toBe(amount);
    if (amount !== 0) expect(amount > 0 ? from : 3 - from).toBe(n[21]);
  });
});

describe("Indiana rules", () => {
  it("holds the published schedule", () => {
    expect(IN_SCHEDULE).toHaveLength(911);
    const row = (income: number) => [1, 2, 3, 4, 5, 6, 7, 8].map((n) => inBasic(income, n));
    expect(row(100)).toEqual([12, 18, 22, 24, 25, 27, 29, 31]);
    expect(row(500)).toEqual([87, 112, 125, 139, 149, 164, 174, 189]);
    expect(row(1000)).toEqual([180, 270, 338, 380, 395, 416, 435, 451]);
    expect(row(5000)).toEqual([497, 701, 806, 903, 993, 1082, 1169, 1251]);
    expect(row(9200)).toEqual([745, 1050, 1208, 1353, 1488, 1622, 1752, 1875]);
    expect(inBasic(10000, 2)).toBe(1140);
    expect([inBasic(94, 1), inBasic(95, 1)]).toEqual([0, 12]);
  });
  it("matches the guidelines' own later-children example (Guideline 3C)", () => {
    const r = run({ a: { gross: 500, laterChildren: 2 }, b: { gross: 300, laterChildren: 1 } });
    expect([r.a.income, r.b.income]).toEqual([451.5, 280.5]);
  });
  it("averages different nights, as in the guidelines' example (Guideline 6)", () => {
    const i = { ...gross(600, 850), children: 3 };
    const one = [56, 120, 180].map((nights) => run({ ...i, nights }).credit);
    expect(run({ ...i, nights: [56, 120, 180] }).credit).toBeCloseTo(
      one.reduce((x, y) => x + y) / 3,
      1,
    );
  });
  it("runs the other way when the credit is larger", () => {
    const r = run({ ...gross(400, 1200), nights: 182 });
    expect(r).toMatchObject({ nonCustodial: "a", payer: "b" });
  });
  it("sets no amount under $100 together (Guideline 2)", () => {
    expect(run(gross(80, 0))).toMatchObject({ underFloor: true, award: 0 });
  });
});
