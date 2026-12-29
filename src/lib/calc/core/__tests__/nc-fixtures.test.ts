import { describe, expect, it } from "vitest";
import { incomeShares } from "../income-shares";
import type { IncomeSharesInputs } from "../types";
import { NC_INCOME_SHARES_SPEC } from "../../states/nc/spec";
import { NC_BCSO_SCHEDULE, NC_SHADED_THROUGH } from "../../states/nc/schedule";

/** Parent B is the paying parent unless a case says otherwise. */
const run = (inputs: Partial<IncomeSharesInputs>) =>
  incomeShares(NC_INCOME_SHARES_SPEC, {
    parentAGrossMonthly: 2000,
    parentBGrossMonthly: 3000,
    numChildren: 1,
    parentingType: "standard",
    arpForStandard: "parent_b",
    ...inputs,
  } as IncomeSharesInputs);
const row = (income: number) => NC_BCSO_SCHEDULE.find((r) => r[0] === income)!;
const add = (id: string, monthly: number, paidBy: "parent_a" | "parent_b") => ({
  id,
  monthly,
  paidBy,
});

describe("NC guidelines effective January 1, 2027, AOC-A-162, worked by hand", () => {
  it("Worksheet A: share of the schedule amount", () => {
    // $5,000 combined, one child: 921. B has 60%.
    expect(row(5000)[1]).toBe(921);
    expect(run({}).allInMonthlyFromA).toBe(-553);
  });

  it("interpolates between rows", () => {
    // $5,000 is 921 and $5,050 is 930, so $5,025 is 925.50. B: 3,025 / 5,025.
    expect(row(5050)[1]).toBe(930);
    expect(run({ parentBGrossMonthly: 3025 }).allInMonthly).toBe(557);
  });

  it("Worksheet A lines 5 to 9: expenses divided, and the payor credited for what they pay", () => {
    // 60% of (921 + 400 + 100) = 852.60, less the 100 B pays.
    const addOns = [
      add("work_related_childcare", 400, "parent_a"),
      add("health_insurance", 100, "parent_b"),
    ];
    expect(run({ addOns }).allInMonthly).toBe(753);
  });

  it("never turns the custodial parent into the payor on Worksheet A", () => {
    const out = run({ addOns: [add("health_insurance", 3000, "parent_b")] });
    expect(out.allInMonthly).toBe(0);
  });

  it("Worksheet B: 1.5 times, crossed with the other parent's nights", () => {
    // 921 x 1.5 = 1,381.50. A: 552.60 x 165/365 = 249.81. B: 828.90 x 200/365 = 454.19.
    const out = run({ parentingType: "custom", parentADays: 200, parentBDays: 165 });
    expect(out.allInMonthlyFromA).toBe(-204);
    // Lines 10 to 14: A pays 300 child care, 180 of it over A's 40% share.
    const withCare = run({
      parentingType: "custom",
      parentADays: 200,
      parentBDays: 165,
      addOns: [add("work_related_childcare", 300, "parent_a")],
    });
    expect(withCare.allInMonthlyFromA).toBe(-384);
  });

  it("Worksheet B starts at 123 nights", () => {
    const at = (b: number) =>
      run({ parentingType: "custom", parentADays: 365 - b, parentBDays: b });
    expect(at(122).allInMonthly).toBe(553);
    // 828.90 x 242/365 - 552.60 x 123/365 = 549.57 - 186.22
    expect(at(123).allInMonthly).toBe(363);
  });

  it("shaded area: the payor's income alone, no expenses, to the last shaded row", () => {
    const addOns = [add("work_related_childcare", 500, "parent_a")];
    for (const [n, limit] of Object.entries(NC_SHADED_THROUGH)) {
      const k = Number(n);
      const base = { parentAGrossMonthly: 6000, numChildren: k, addOns };
      const shaded = run({ ...base, parentBGrossMonthly: limit });
      expect(shaded.allInMonthly).toBe(row(limit)[k]);
      expect(shaded.ssrApplied).toBe(true);
      expect(shaded.addOnsTotalFromA).toBe(0);
      expect(run({ ...base, parentBGrossMonthly: limit + 50 }).ssrApplied).toBe(false);
    }
  });

  it("$100 minimum under $1,600, even with no income", () => {
    expect(run({ parentBGrossMonthly: 1599 }).allInMonthly).toBe(100);
    expect(run({ parentBGrossMonthly: 0 }).allInMonthly).toBe(100);
  });

  it("no reserve on Worksheet B", () => {
    const out = run({
      parentBGrossMonthly: 1500,
      parentingType: "custom",
      parentADays: 200,
      parentBDays: 165,
    });
    expect(out.ssrApplied).toBe(false);
  });

  it("above $50,000 says the schedule stops", () => {
    const out = run({ parentAGrossMonthly: 30000, parentBGrossMonthly: 30000 });
    expect(out.bcso).toBe(3760);
    expect(out.warnings.join(" ")).toContain("case by case");
  });

  it("schedule: every $50 from $1,600 to $50,000, never falling", () => {
    const rows = NC_BCSO_SCHEDULE.slice(1);
    expect(rows.length).toBe(969);
    rows.forEach((r, i) => {
      expect(r[0]).toBe(1600 + 50 * i);
      expect(r.length).toBe(7);
      if (i) for (let k = 1; k <= 6; k++) expect(r[k]).toBeGreaterThanOrEqual(rows[i - 1][k]);
    });
  });
});
