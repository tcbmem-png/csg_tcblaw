import { describe, expect, it } from "vitest";
import { loadFixtures } from "../fixtures";
import { incomeShares } from "../income-shares";
import type { IncomeSharesInputs, IncomeSharesOutputs } from "../types";
import { KY_INCOME_SHARES_SPEC } from "../../states/ky/spec";
import { KY_BCSO_SCHEDULE } from "../../states/ky/schedule";

const run = (inputs: Partial<IncomeSharesInputs>) =>
  incomeShares(KY_INCOME_SHARES_SPEC, {
    parentAGrossMonthly: 2000,
    parentBGrossMonthly: 3000,
    numChildren: 2,
    parentingType: "standard",
    arpForStandard: "parent_b",
    ...inputs,
  } as IncomeSharesInputs);

describe("KY against the Commonwealth's calculator, KRS 403.211 to 403.2122", () => {
  for (const fx of loadFixtures<IncomeSharesInputs, IncomeSharesOutputs>(
    new URL("../../states/ky/fixtures.json", import.meta.url),
  )) {
    it(fx.id, () => {
      const out = incomeShares(KY_INCOME_SHARES_SPEC, fx.inputs as IncomeSharesInputs);
      expect(out.errors).toEqual([]);
      // Within a cent: the state's calculator rounds exact half cents both ways.
      expect(Math.abs(out.allInMonthly - fx.expected.allInMonthly!)).toBeLessThan(0.0101);
      expect(out.allInDirection).toBe(fx.expected.allInDirection);
    });
  }

  it("table: every $100 from $0 to $30,000, never falling (KRS 403.212(9))", () => {
    expect(KY_BCSO_SCHEDULE.length).toBe(301);
    KY_BCSO_SCHEDULE.forEach((r, i) => {
      expect(r[0]).toBe(100 * i);
      expect(r.length).toBe(7);
      if (i)
        for (let k = 1; k <= 6; k++)
          expect(r[k]).toBeGreaterThanOrEqual(KY_BCSO_SCHEDULE[i - 1][k]);
    });
  });

  it("credit chart: first and last day of each band, KRS 403.2122(4)", () => {
    const share = 0.6 * 1103;
    for (const [day, pct] of [
      [87, 0],
      [88, 15],
      [115, 15],
      [116, 20.5],
      [129, 20.5],
      [130, 25],
      [142, 25],
      [143, 30.5],
      [152, 30.5],
      [153, 36],
      [162, 36],
      [163, 42],
      [172, 42],
      [173, 48.5],
      [181, 48.5],
      [182, 50],
    ]) {
      const out = run({ parentingType: "custom", parentADays: 365 - day, parentBDays: day });
      expect(out.allInMonthlyFromA).toBeCloseTo(-(share - (pct / 100) * 1103), 1);
    }
  });

  it("the equal option matches 182.5 days each", () => {
    expect(run({ parentingType: "equal" }).allInMonthly).toBeCloseTo(110.3, 2);
  });

  it("a premium paid by a parent with no income is still divided by share, KRS 403.211(7)(a)", () => {
    // The state's calculator leaves this premium out (1,102). The statute allocates it.
    const out = run({
      numChildren: 3,
      parentAGrossMonthly: 0,
      parentBGrossMonthly: 4000,
      addOns: [{ id: "health_insurance", monthly: 200, paidBy: "parent_a" }],
    });
    expect(out.allInMonthly).toBe(1302);
  });
});
