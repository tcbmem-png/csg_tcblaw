/**
 * Cases that gave wrong numbers before 2026-12-28. Each expected value is worked
 * by hand from the schedule row and the cited rule.
 */
import { describe, expect, it } from "vitest";
import { incomeShares } from "../income-shares";
import type { IncomeSharesSpec } from "../spec";
import type { IncomeSharesInputs } from "../types";
import { FL_INCOME_SHARES_SPEC as FL } from "../../states/fl/spec";
import { LA_INCOME_SHARES_SPEC as LA } from "../../states/la/spec";
import { AL_INCOME_SHARES_SPEC as AL } from "../../states/al/spec";
import { AR_INCOME_SHARES_SPEC as AR } from "../../states/ar/spec";
import { GA_INCOME_SHARES_SPEC as GA } from "../../states/ga/spec";
import { calculate, defaultInputs } from "../../calc";

const run = (spec: IncomeSharesSpec, patch: Partial<IncomeSharesInputs>) =>
  incomeShares(spec, {
    parentAGrossMonthly: 4000,
    parentBGrossMonthly: 3000,
    parentANetDeductions: [],
    parentBNetDeductions: [],
    numChildren: 1,
    parentingType: "standard",
    ...patch,
  });
const nights = (a: number, b: number) =>
  ({ parentingType: "custom", parentADays: a, parentBDays: b }) as const;

describe("Florida, Fla. Stat. § 61.30(11)(b)", () => {
  it("equal time runs the 1.5x cross-multiply, not the sole-custody share", () => {
    const eq = run(FL, { parentingType: "equal" });
    // Both halves of the time cancel to 0.75 x BCSO x (4/7 - 3/7).
    expect(eq.allInMonthly).toBe(Math.round((0.75 * eq.bcso) / 7));
    expect(eq.allInMonthly).toBe(130);
    expect(eq.allInDirection).toBe("parent_a_to_b");
    expect(run(FL, nights(182.5, 182.5)).allInMonthly).toBe(130);
    expect(run(FL, nights(182, 183)).allInMonthly).toBe(132);
  });
  it("the parent with fewer nights pays below 73 nights", () => {
    const out = run(FL, nights(300, 65));
    expect(out.allInDirection).toBe("parent_b_to_a");
    expect(out.allInMonthly).toBe(Math.round((out.bcso * 3) / 7));
  });
});

describe.each([["LA", LA], ["AL", AL]] as const)("%s custom overnights", (_, spec) => {
  it("the parent with fewer nights pays their own share", () => {
    const b = run(spec, nights(300, 65));
    expect(b.allInDirection).toBe("parent_b_to_a");
    expect(b.allInMonthly).toBe(run(spec, { arpForStandard: "parent_b" }).allInMonthly);
    const a = run(spec, nights(65, 300));
    expect(a.allInMonthly).toBe(run(spec, {}).allInMonthly);
    expect(a.warnings.join()).toMatch(/court/);
  });
  it("182/183 matches equal time", () => {
    const even = run(spec, nights(182, 183));
    expect(even.parentingBand).toBe("shared_custody");
    expect(Math.abs(even.allInMonthly - run(spec, { parentingType: "equal" }).allInMonthly)).toBeLessThan(4);
  });
});

it("Louisiana shared custody weighs the actual time split, La. R.S. 9:315.9(A)(3)", () => {
  const out = run(LA, { parentingType: "equal", parentADays: 170, parentBDays: 195 });
  const raw = 1.5 * out.bcso * (out.piA * (195 / 365) - out.piB * (170 / 365));
  expect(out.allInMonthly).toBeCloseTo(raw, 1);
});

describe("Arkansas, Administrative Order No. 10", () => {
  it("80 nights is standard, not equal time", () => {
    const out = run(AR, nights(80, 285));
    expect(out.allInMonthly).toBe(509);
    expect(out.allInMonthly).toBe(run(AR, {}).allInMonthly);
    expect(run(AR, nights(285, 80)).allInDirection).toBe("parent_b_to_a");
  });
  it("150 nights is not adjusted, and says the court may", () => {
    const out = run(AR, nights(150, 215));
    expect(out.allInMonthly).toBe(509);
    expect(out.warnings.join()).toMatch(/discretionary/);
  });
  it("182/183 is the equal-time offset", () => {
    expect(run(AR, nights(182, 183)).allInMonthly).toBe(run(AR, { parentingType: "equal" }).allInMonthly);
  });
});

describe("Georgia, O.C.G.A. § 19-6-15", () => {
  const low = { parentAGrossMonthly: 1800, parentBGrossMonthly: 3000 };
  it("(i.1) low-income limit applies to the total, after childcare", () => {
    const out = run(GA, {
      ...low,
      addOns: [{ id: "work_related_childcare", monthly: 400, paidBy: "parent_b" }],
    });
    expect(out.allInMonthly).toBe(342); // (p) table, 1 child, $1,800
    expect(out.ssrApplied).toBe(true);
  });
  it("without add-ons the limit works as before", () => {
    expect(run(GA, low).allInMonthly).toBeLessThanOrEqual(342);
  });
  it("(a)(14) overnights decide the noncustodial parent, whichever is picked", () => {
    const picks = (["parent_a", "parent_b"] as const).map((arpForStandard) =>
      run(GA, { ...nights(300, 65), arpForStandard }),
    );
    expect(picks[0]).toEqual(picks[1]);
    expect(Math.round(picks[0].allInMonthly)).toBe(439);
    expect(picks[0].allInDirection).toBe("parent_b_to_a");
  });
});

describe("Tennessee, Rule 1240-02-04-.04(7)(i)", () => {
  const tn = (a: number) =>
    calculate({
      ...defaultInputs(),
      parentAGrossMonthly: 6000,
      parentBGrossMonthly: 4000,
      numChildren: 2,
      parentingType: "custom",
      parentADays: a,
      parentBDays: 365 - a,
    });
  it("counts each day less than 69", () => {
    const base = tn(69);
    const share = base.bcso * base.piA;
    expect(base.netPresumptiveSupport).toBe(Math.round(share));
    expect(tn(68).netPresumptiveSupport).toBe(Math.round(share * (1 + 1 / 365)));
    expect(tn(60).netPresumptiveSupport).toBe(Math.round(share * (1 + 9 / 365)));
  });
});
