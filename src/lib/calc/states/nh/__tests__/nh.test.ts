import { describe, expect, it } from "vitest";
import fixtures from "../fixtures.json";
import { calculateNh, nhPercent, nhTable, type NhFrequency, type NhInputs } from "../calc";

type Family = [number, NhFrequency, number[], number[]];
const run = (i: Partial<NhInputs>) =>
  calculateNh({
    a: {},
    b: {},
    children: 1,
    with: "b",
    frequency: "monthly",
    ...i,
  });

/** Monthly amounts: for the paying then the receiving parent, gross, support paid to others, half of
 * self-employment tax, retirement and state tax; then child care and medical for each. */
describe("New Hampshire, against the state's calculator, December 29, 2026", () => {
  it.each((fixtures.families as Family[]).map((f, i) => [i, f] as const))("family %i", (_, f) => {
    const [children, frequency, v, out] = f;
    const side = (k: number, care: number, medical: number) => ({
      gross: v[k],
      paidToOthers: v[k + 2],
      halfSelfEmploymentTax: v[k + 4],
      retirement: v[k + 6],
      stateTax: v[k + 8],
      childCare: v[care],
      medical: v[medical],
    });
    const r = run({ a: side(0, 10, 11), b: side(1, 12, 13), children, frequency });
    const [combined, support, percent, both, share, owed, available, monthly, award] = out;
    expect(r.combined).toBeCloseTo(combined, 2);
    // The state's form leaves line 7A at zero when the paying parent is under about $1,780.
    if (support > 0) {
      expect(r.total).toBeCloseTo(support, 2);
      expect(r.percent).toBeCloseTo(percent, 2);
    }
    expect(r.payerIncome + r.otherIncome).toBeCloseTo(both, 2);
    expect(r.share * 100).toBeCloseTo(share, 2);
    expect(r.owed).toBeCloseTo(owed, 2);
    expect(r.available).toBeCloseTo(available, 2);
    expect(r.monthly).toBeCloseTo(monthly, 2);
    expect(r.award).toBe(award);
  });
  it.each(fixtures.table as number[][])("table row at $%i", (income, support, percent) => {
    const t = nhTable(income, 1);
    expect(t.support).toBeCloseTo(support, 2);
    expect(t.percent).toBeCloseTo(percent, 2);
  });
});

describe("New Hampshire rules", () => {
  it("runs evenly between the statute's percentages (RSA 458-C:3, I)", () => {
    expect([1, 2, 3, 4, 6].map((n) => nhPercent(15000, n))).toEqual([25.6, 35.5, 42.5, 45, 45]);
    expect([1, 2, 3, 4].map((n) => nhPercent(200000, n))).toEqual([19, 26, 31, 33.5]);
    expect(nhPercent(30000, 2)).toBeCloseTo(34.25, 6);
    expect(nhPercent(85000, 3)).toBeCloseTo(34.75, 6);
  });
  it("leaves the paying parent the reserve (RSA 458-C:3, IV)", () => {
    expect(run({ a: { gross: 1900 }, b: { gross: 3000 }, children: 4 })).toMatchObject({
      monthly: 171,
      basis: "reserve",
    });
    expect(run({ a: { gross: 1700 }, b: { gross: 3000 } })).toMatchObject({
      monthly: 50,
      basis: "minimum",
    });
    expect(run({ b: { gross: 3000 } }).award).toBe(50);
  });
  it("raises the share for the receiving parent's costs (RSA 458-C:3, II(c))", () => {
    const i = { a: { gross: 5000 }, b: { gross: 3000, childCare: 4000 }, children: 3 };
    expect(run(i)).toMatchObject({ share: 1, award: 2251 });
    expect(run({ ...i, frequency: "biweekly" }).award).toBe(1037);
  });
  it("knows similar incomes (RSA 458-C:2, X-a)", () => {
    expect(run({ a: { gross: 5000 }, b: { gross: 4500 } }).similar).toBe(true);
    expect(run({ a: { gross: 5000 }, b: { gross: 4499 } }).similar).toBe(false);
  });
  it("sets medical support at 4% of each gross income (RSA 458-C:3, V)", () => {
    expect(run({ a: { gross: 5000 }, b: { gross: 3000 } }).medical).toEqual({ a: 200, b: 120 });
  });
  it("switches the paying parent", () => {
    expect(run({ b: { gross: 5000 }, a: { gross: 3000 }, with: "a", children: 2 })).toMatchObject({
      payer: "b",
      award: 1168,
    });
  });
});
