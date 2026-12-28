/**
 * Florida and Alabama low-income rules, each value worked by hand from the
 * schedule row and the cited rule.
 */
import { describe, expect, it } from "vitest";
import { incomeShares } from "../income-shares";
import type { IncomeSharesSpec } from "../spec";
import type { IncomeSharesInputs } from "../types";
import { FL_INCOME_SHARES_SPEC as FL } from "../../states/fl/spec";
import { AL_INCOME_SHARES_SPEC as AL } from "../../states/al/spec";

const run = (spec: IncomeSharesSpec, a: number, patch: Partial<IncomeSharesInputs> = {}) =>
  incomeShares(spec, {
    parentAGrossMonthly: a,
    parentBGrossMonthly: 3000,
    parentANetDeductions: [],
    parentBNetDeductions: [],
    numChildren: 1,
    parentingType: "standard",
    arpForStandard: "parent_a",
    ...patch,
  });
const childcare = (monthly: number, paidBy: "parent_a" | "parent_b") => ({
  addOns: [{ id: "childcare", label: "Childcare", monthly, paidBy }],
});

describe("Florida § 61.30(6)(a): only below the schedule", () => {
  it("net of $1,400 pays the ordinary share plus childcare", () => {
    // 1400/4400 x (898 + 400) = 413
    const out = run(FL, 1400, childcare(400, "parent_b"));
    expect(out.allInMonthly).toBe(413);
    expect(out.ssrApplied).toBe(false);
  });
  it("turns on below $800, not at it", () => {
    expect(run(FL, 800).ssrApplied).toBe(false);
    // 800/3800 x 793 = 167
    expect(run(FL, 800).allInMonthly).toBe(167);
    const under = run(FL, 799);
    expect(under.ssrApplied).toBe(true);
    expect(under.allInMonthly).toBe(0);
    expect(under.minimumOrderApplied).toBe(true);
  });
});

describe("Alabama Rule 32(C)(5), Form CS-42 Lines 10-13", () => {
  it("compares the reserve after childcare: 0.85 x (1400 - 981) = 356", () => {
    const one = run(AL, 1400, childcare(400, "parent_b"));
    expect(one.allInMonthly).toBe(356);
    expect(one.ssrApplied).toBe(true);
    expect(run(AL, 1400, { numChildren: 2, ...childcare(400, "parent_b") }).allInMonthly).toBe(356);
  });
  it("credits childcare the obligor pays before the comparison, and stops at $0", () => {
    const credited = run(AL, 1400, childcare(100, "parent_a"));
    expect(credited.ssrApplied).toBe(false);
    expect(credited.allInMonthly).toBe(Math.round(credited.piA * (credited.bcso + 100) - 100));
    const zero = run(AL, 1400, childcare(2000, "parent_a"));
    expect(zero.allInMonthly).toBe(0);
  });
  it("Line 12 is never below $50", () => {
    // 0.85 x (1000 - 981) = 16, so Line 12 is 50
    const out = run(AL, 1000);
    expect(out.allInMonthly).toBe(50);
    expect(out.minimumOrderApplied).toBe(true);
  });
  it("a deviation changes the capped amount", () => {
    const out = run(AL, 1400, {
      ...childcare(400, "parent_b"),
      directDeviations: [{ id: "d", amount: 50, direction: "decrease" }],
    });
    expect(out.allInMonthly).toBe(306);
  });
});
