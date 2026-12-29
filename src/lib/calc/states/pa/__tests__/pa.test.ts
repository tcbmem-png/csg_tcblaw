import { describe, expect, it } from "vitest";
import { ND_TAX } from "../../nd/calc";
import fixtures from "../fixtures.json";
import { calculatePa, PA_SHADED_TO, paBasic, paNet, type PaInputs } from "../calc";
import { PA_SCHEDULE } from "../scale";

/** c and p are the custodial and paying parents' gross pay; cc/pc child care, ch/ph insurance,
 * pu union dues, pr retirement; s and d a tax status and dependents this page does not offer.
 * r: both nets, schedule amount, percent, basic share, child care, insurance, total. */
interface Fixture {
  n: number;
  c: number;
  p: number;
  cc?: number;
  pc?: number;
  ch?: number;
  ph?: number;
  pu?: number;
  pr?: number;
  cs?: string;
  ps?: string;
  r: number[];
}
const run = (i: Partial<PaInputs>) =>
  calculatePa({ a: {}, b: {}, children: 1, custody: { kind: "nights", nightsWithA: 0 }, ...i });
const nets = (a: number, b: number) => ({ a: { net: a }, b: { net: b } });

describe("Pennsylvania, against the state's estimator, December 29, 2026", () => {
  it.each((fixtures as Fixture[]).map((f, i) => [i, f] as const))("family %i", (_, f) => {
    const [netC, netP, schedule, percent, basic, care, insurance, total] = f.r;
    // The estimator was using 2026 federal figures.
    if (!f.cs) expect(Math.abs(paNet({ gross: f.c }, ND_TAX).net - netC)).toBeLessThan(0.025);
    const deductions = (f.pu ?? 0) + (f.pr ?? 0);
    if (!f.ps)
      expect(Math.abs(paNet({ gross: f.p, deductions }, ND_TAX).net - netP)).toBeLessThan(0.025);
    const r = run({
      a: { net: netP, childCare: f.pc, insurance: f.ph },
      b: { net: netC, childCare: f.cc, insurance: f.ch },
      children: f.n,
    });
    expect(r.owedByA?.schedule).toBe(schedule);
    expect(r.a.percent).toBe(percent);
    expect(r.owedByA?.formula).toBe(basic);
    const costs = (r.costsOwed?.amount ?? 0) * (r.costsOwed?.from === "b" ? -1 : 1);
    expect(Math.abs(costs - care - insurance)).toBeLessThan(0.015);
    // The estimator leaves out the low-income step in Rule 1910.16-2(e)(1)(ii).
    if (r.owedByA?.alone === null) expect(Math.abs(r.award - total)).toBeLessThan(0.015);
    else expect(r.basic).toBeLessThanOrEqual(basic);
  });
});

/** The Rules round shares to a whole percent in their examples. */
const close = (got: number, printed: number, schedule: number) =>
  expect(Math.abs(got - printed)).toBeLessThan(schedule * 0.005 + 1);

describe("Pennsylvania, the Rules' own examples", () => {
  it("shared custody (1910.16-4(c), Example 1)", () => {
    const at = (nightsWithA: number) =>
      run({ ...nets(5000, 2300), children: 2, custody: { kind: "nights", nightsWithA } });
    expect(at(0).owedByA?.schedule).toBe(1960);
    close(at(145).award, 1333, 1960);
    close(at(146).award, 1137, 1960);
    close(at(164.25).award, 1039, 1960);
    close(at(182.5).award, 941, 1960);
  });
  it("equal time evens out the incomes (Examples 2 and 3)", () => {
    const equal = { kind: "nights", nightsWithA: 182.5 } as const;
    const two = run({ ...nets(2700, 3000), children: 2, custody: equal });
    expect(two).toMatchObject({ payer: "b", award: 150 });
    close(two.beforeEven!, 566, 1715);
    expect(run({ ...nets(3000, 2500), children: 2, custody: equal }).award).toBe(250);
  });
  it("some children with each parent (1910.16-4(d)(1), Example 1)", () => {
    const r = run({ ...nets(4000, 2000), children: 3, custody: { kind: "split", withA: 1 } });
    close(r.owedByA!.amount, 1189, 1774);
    close(r.owedByB!.amount, 392, 1186);
    expect(r.payer).toBe("a");
    expect(Math.abs(r.award - 797)).toBeLessThan(16);
  });
  it("low income (1910.16-2(e)(1)(ii))", () => {
    const r = run({ ...nets(1500, 2500), children: 2 });
    close(r.owedByA!.formula, 523, 1377);
    expect(r.award).toBe(223);
  });
  it("child care (1910.16-6(a))", () => {
    const r = run({
      a: { net: 3500, childCare: 100 },
      b: { net: 2000, childCare: 400 },
      children: 2,
    });
    close(r.award, 1304, 1694 + 500);
  });
  it("new families (1910.16-7)", () => {
    close(run({ ...nets(2500, 500) }).award, 576, 691);
    close(run({ ...nets(3800, 1100), children: 2 }).award, 1259, 1614);
    expect(run({ ...nets(3800, 0) }).award).toBe(875);
    expect(run({ ...nets(1500, 1500) }).owedByA?.formula).toBe(345.5);
  });
});

describe("Pennsylvania rules", () => {
  it("holds the schedule (1910.16-3)", () => {
    expect(PA_SCHEDULE).toHaveLength(575);
    expect(paBasic(1300, 1)).toBe(41);
    expect(paBasic(1274, 1)).toBe(0);
    expect(paBasic(15000, 2)).toBe(3247);
    expect(paBasic(30000, 6)).toBe(7750);
  });
  it("marks the rows the reserve sets", () => {
    PA_SHADED_TO.forEach((to, i) => {
      const part = 0.9 + i / 100;
      for (let row = 1300; row <= to; row += 50)
        expect(Math.abs(paBasic(row, i + 1) - part * (row - 1255))).toBeLessThan(1.1);
      expect(part * (to + 50 - 1255) - paBasic(to + 50, i + 1)).toBeGreaterThan(3);
    });
  });
  it("adds a part of income over $30,000 (1910.16-3.1)", () => {
    expect(paBasic(40000, 1)).toBe(4149);
    expect(paBasic(40000, 3)).toBe(6273);
  });
  it("adds for a seventh child (1910.16-4(b))", () => {
    expect(paBasic(5000, 8)).toBe(2603 + 2 * (2603 - 2394));
  });
  it("leaves a parent at the reserve to the court", () => {
    const r = run(nets(1255, 3000));
    expect(r).toMatchObject({ award: 0, payer: null });
    expect(r.owedByA?.underReserve).toBe(true);
  });
  it("asks nothing of empty input", () => {
    expect(run({})).toMatchObject({ award: 0, payer: null });
  });
});
