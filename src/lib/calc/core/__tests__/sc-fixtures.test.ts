import { describe, expect, it } from "vitest";
import { loadFixtures } from "../fixtures";
import { incomeShares } from "../income-shares";
import type { IncomeSharesInputs, IncomeSharesOutputs } from "../types";
import { SC_INCOME_SHARES_SPEC } from "../../states/sc/spec";
import { SC_BCSO_SCHEDULE, SC_SHADED_THROUGH } from "../../states/sc/schedule";

const run = (inputs: Partial<IncomeSharesInputs>) =>
  incomeShares(SC_INCOME_SHARES_SPEC, {
    parentAGrossMonthly: 2000,
    parentBGrossMonthly: 3000,
    numChildren: 1,
    parentingType: "standard",
    arpForStandard: "parent_b",
    ...inputs,
  } as IncomeSharesInputs);

describe("SC against the state's calculator, S.C. Code Regs. 114-4710 to 114-4750", () => {
  for (const fx of loadFixtures<IncomeSharesInputs, IncomeSharesOutputs>(
    new URL("../../states/sc/fixtures.json", import.meta.url),
  )) {
    it(`${fx.id} ${fx.notes ?? ""}`, () => {
      const out = incomeShares(SC_INCOME_SHARES_SPEC, fx.inputs as IncomeSharesInputs);
      expect(out.errors).toEqual([]);
      expect(Math.abs(out.allInMonthly - fx.expected.allInMonthly!)).toBeLessThan(0.0101);
      expect(out.allInDirection).toBe(fx.expected.allInDirection);
    });
  }

  it("table: every $50 from $750 to $40,000, never falling (114-4750)", () => {
    expect(SC_BCSO_SCHEDULE.length).toBe(786);
    SC_BCSO_SCHEDULE.forEach((r, i) => {
      expect(r[0]).toBe(750 + 50 * i);
      expect(r.length).toBe(7);
      if (i)
        for (let k = 1; k <= 6; k++)
          expect(r[k]).toBeGreaterThanOrEqual(SC_BCSO_SCHEDULE[i - 1][k]);
    });
  });

  it("shaded area: the payor's income alone, no expenses, 114-4720(A)(11)", () => {
    // The state's calculator shows $341.25 here. The regulation says "must."
    const out = run({
      parentBGrossMonthly: 1200,
      addOns: [
        { id: "health_insurance", monthly: 100, paidBy: "parent_a" },
        { id: "work_related_childcare", monthly: 200, paidBy: "parent_a" },
      ],
    });
    expect(out.allInMonthlyFromA).toBe(-239);
    expect(out.ssrApplied).toBe(true);
  });

  it("shaded area ends with the last shaded row for every number of children", () => {
    for (let n = 1; n <= 6; n++) {
      const top = SC_SHADED_THROUGH[n];
      expect(run({ numChildren: n, parentBGrossMonthly: top }).ssrApplied).toBe(true);
      expect(run({ numChildren: n, parentBGrossMonthly: top + 50 }).ssrApplied).toBe(false);
    }
  });

  it("alimony received counts toward the child care line, 114-4720(A)(2), (14)", () => {
    // 3,300 with alimony is over 3,200: 400 - 68 = 332. Shares .476/.524 of 6,300.
    // Row 6,300, one child, plus 332, times .476. The state's calculator shows $616.42.
    const row = SC_BCSO_SCHEDULE.find((r) => r[0] === 6300)![1];
    const out = run({
      parentAGrossMonthly: 3300,
      addOns: [{ id: "work_related_childcare", monthly: 400, paidBy: "parent_a" }],
    });
    expect(out.allInMonthly).toBeCloseTo((row + 332) * 0.476, 2);
  });

  it("110 nights steps down from Worksheet A; 109 stays on it, 114-4730(A)", () => {
    const at = (n: number) =>
      run({
        numChildren: 2,
        parentAGrossMonthly: 3000,
        parentBGrossMonthly: 5000,
        parentingType: "custom",
        parentADays: 365 - n,
        parentBDays: n,
      });
    expect(at(109).allInMonthly).toBe(958.75);
    expect(at(110).allInMonthly).toBeCloseTo(946.86, 2);
    expect(at(110).parentingBand).toBe("graduated");
    expect(at(129).parentingBand).toBe("shared_custody");
  });

  it("direct payments can bring Worksheet A to zero, never below", () => {
    const out = run({ addOns: [{ id: "health_insurance", monthly: 2000, paidBy: "parent_b" }] });
    expect(out.allInMonthly).toBe(0);
  });

  it("above $40,000 says the court decides, 114-4710(A)(3)", () => {
    const out = run({ parentAGrossMonthly: 20000, parentBGrossMonthly: 30000 });
    expect(out.warnings.join(" ")).toContain("case by case");
  });
});
