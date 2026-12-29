import { describe, expect, it } from "vitest";
import fixtures from "../fixtures.json";
import { calculateNm, nmBasic, type NmInputs } from "../calc";
import { NM_SCHEDULE } from "../scale";

const run = (i: Partial<NmInputs>) =>
  calculateNm({ a: {}, b: {}, children: 1, custody: { kind: "basic", with: "b" }, ...i });
const gross = (a: number, b: number) => ({ a: { gross: a }, b: { gross: b } });

/** Worksheet B or not; children; custodial and other parent's gross; insurance, child care and
 * other costs for each in turn; days with the other parent; then the schedule amount, each parent's
 * line 9 (A) or line 10 (B), the award, and a flag: the reserve on A, custodial parent pays on B. */
describe("New Mexico, against the courts' calculator, December 29, 2026", () => {
  it.each((fixtures as number[][]).map((f, i) => [i, f] as const))("family %i", (_, f) => {
    const [shared, n, gc, go, hc, ho, cc, co, xc, xo, days, schedule, dc, dof, award, flag] = f;
    const r = calculateNm({
      a: { gross: go, insurance: ho, childCare: co, extra: xo },
      b: { gross: gc, insurance: hc, childCare: cc, extra: xc },
      children: n,
      custody: shared ? { kind: "shared", daysWithA: days } : { kind: "basic", with: "b" },
    });
    expect(r.schedule).toBeCloseTo(schedule, 6);
    expect(r.award).toBeCloseTo(award, 2);
    if (shared) {
      expect(r.a.basic).toBeCloseTo(dof, 1);
      expect(r.b.basic).toBeCloseTo(dc, 1);
      expect(r.payer).toBe(flag ? "b" : "a");
    } else expect(r.reserve).toBe(flag === 1);
  });
});

describe("New Mexico rules", () => {
  it("holds the schedule (8.50.108.10 NMAC)", () => {
    expect(NM_SCHEDULE).toHaveLength(772);
    const row = (income: number) => [1, 2, 3, 4, 5, 6].map((n) => nmBasic(income, n));
    // As printed by the Third Judicial District Court.
    expect(row(5000)).toEqual([819, 1233, 1479, 1652, 1817, 1975]);
    expect(row(9951)).toEqual([1184, 1754, 2060, 2301, 2532, 2752]);
    expect(row(20000)).toEqual([1879, 2735, 3156, 3525, 3878, 4215]);
    expect(row(40000)).toEqual([2956, 4341, 5058, 5650, 6214, 6755]);
    expect(nmBasic(50000, 2)).toBeCloseTo(4341 + 770, 6);
    expect([nmBasic(0, 1), nmBasic(1449, 1), nmBasic(1450, 1), nmBasic(1501, 1)]).toEqual([
      60, 60, 89, 124,
    ]);
  });
  it("counts only the paying parent's income under the reserve", () => {
    const r = run({ a: { gross: 1800 }, b: { gross: 9000, childCare: 800 } });
    expect(r).toMatchObject({ reserve: true, award: 299, costs: 0, costsOwed: null });
    expect(run(gross(1801, 9000)).reserve).toBe(false);
  });
  it("takes off alimony and support for earlier children (§ 40-4-11.1(C)(2))", () => {
    expect(run({ a: { gross: 4000, paidToOthers: 500 }, b: {} }).a.income).toBe(3500);
  });
  it("does not run the other way on Worksheet A", () => {
    const r = run({ a: { gross: 2500, insurance: 900, childCare: 900 }, b: { gross: 2500 } });
    expect(r).toMatchObject({ award: 0, payer: null });
    expect(r.overpaid).toBeCloseTo(900 - nmBasic(5000, 1) / 2, 2);
  });
  it("cancels out with equal incomes and days", () => {
    const r = run({ ...gross(4000, 4000), custody: { kind: "shared", daysWithA: 182.5 } });
    expect(r.award).toBe(0);
  });
  it("flags more than 40% of gross income (§ 40-4-11.1(L))", () => {
    const costly = { a: { gross: 3900 }, b: { childCare: 900 }, children: 3 };
    expect(run(costly).hardship).toBe(true);
    expect(run({ ...gross(3900, 3900), children: 2 }).hardship).toBe(false);
  });
  it("asks nothing of empty input", () => {
    expect(run({})).toMatchObject({ award: 0, payer: null });
  });
});
