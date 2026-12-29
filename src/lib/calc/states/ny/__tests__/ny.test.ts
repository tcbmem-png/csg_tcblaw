import { describe, expect, it } from "vitest";
import { calculateNy, nyFica, type NyInputs, type NyParentInput } from "../calc";

const p = (gross: number, o: Partial<NyParentInput> = {}): NyParentInput => ({
  gross,
  fica: 0,
  otherDeductions: 0,
  healthInsurance: 0,
  ...o,
});
const run = (o: Partial<NyInputs>) =>
  calculateNy({ a: p(0), b: p(0), numChildren: 1, custody: "a", childCare: 0, ...o });

// Rows printed on the Child Support Standards Chart, LDSS 4515 (Rev. 03/26):
// noncustodial parent's income, then one, two, three, four, and five or more children.
const CHART: [number, ...number[]][] = [
  [16200, 300, 300, 300, 300, 300],
  [18700, 300, 300, 300, 300, 300],
  [19300, 600, 300, 300, 300, 300],
  [19900, 600, 300, 300, 300, 300],
  [20900, 600, 300, 300, 300, 300],
  [21500, 600, 600, 300, 300, 300],
  [22000, 600, 600, 300, 300, 300],
  [22200, 654, 654, 300, 300, 300],
  [22600, 1054, 1054, 1054, 300, 300],
  [23100, 1554, 1554, 1554, 300, 300],
  [24500, 2954, 2954, 2954, 2954, 300],
  [25600, 4054, 4054, 4054, 4054, 4054],
  [25900, 4354, 4354, 4354, 4354, 4354],
  [26000, 4420, 4454, 4454, 4454, 4454],
  [28700, 4879, 7154, 7154, 7154, 7154],
  [30300, 5151, 7575, 8754, 8754, 8754],
  [31200, 5304, 7800, 9048, 9654, 9654],
  [33100, 5627, 8275, 9599, 10261, 11554],
  [40000, 6800, 10000, 11600, 12400, 14000],
  [60000, 10200, 15000, 17400, 18600, 21000],
  [100000, 17000, 25000, 29000, 31000, 35000],
  [150000, 25500, 37500, 43500, 46500, 52500],
];

describe("New York, Family Court Act § 413", () => {
  it("matches the state's 2026 chart", () => {
    for (const [income, ...amounts] of CHART)
      amounts.forEach((amount, i) =>
        expect(run({ b: p(income), numChildren: i + 1 }).yearly, `${income}/${i + 1}`).toBe(amount),
      );
  });

  it("applies the percentage above $193,000 only when asked", () => {
    // Chart row 199,900, which runs past the statutory amount.
    expect(run({ b: p(199900), includeAbove: true }).yearly).toBe(33983);
    expect(run({ b: p(199900) }).yearly).toBe(32810);
    // 150,000 of 250,000 is 60%; 193,000 x 25% x 60% = 28,950.
    const r = run({ a: p(100000), b: p(150000), numChildren: 2 });
    expect(r.yearly).toBe(28950);
    expect(r.shareOfAll).toBe(37500);
  });

  it("prorates child care and health insurance", () => {
    // 60% share: 60,000 x 17% = 10,200; child care 10,000 x 60%; premium 3,000 x 60%.
    const base = { a: p(40000), b: p(60000), childCare: 10000 };
    expect(run({ ...base, a: p(40000, { healthInsurance: 3000 }) }).yearly).toBe(18000);
    // The payer carries the insurance: less 40% of 3,000.
    expect(run({ ...base, b: p(60000, { healthInsurance: 3000 }) }).yearly).toBe(15000);
  });

  it("leaves add-ons out when the payer is under the reserve", () => {
    const r = run({ a: p(25600), b: p(25600), childCare: 5000 });
    expect([r.lowIncome, r.yearly, r.childCare, r.addOnsIncluded]).toEqual([
      "reserve",
      4054,
      2500,
      false,
    ]);
    expect(run({ b: p(18000), childCare: 5000 }).yearly).toBe(300);
  });

  it("treats the higher earner as the payer when time is equal", () => {
    const r = run({ a: p(90000), b: p(60000), custody: "equal" });
    expect([r.payer, r.yearly]).toEqual(["a", 15300]);
  });

  it("subtracts FICA and the other listed amounts", () => {
    expect(nyFica(100000)).toBe(7650);
    expect(nyFica(300000)).toBe(16272.6); // 192,300 x 6.2% + 300,000 x 1.45%
    const r = run({ b: p(100000, { fica: null, otherDeductions: 2350 }) });
    expect([r.incomeB, r.yearly]).toEqual([90000, 15300]);
  });
});
