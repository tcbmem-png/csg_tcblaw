import { describe, expect, it } from "vitest";
import { calculate, defaultInputs } from "../calc";
import { lookupBcso } from "../bcso";

describe("BCSO lookup", () => {
  it("rounds AGI UP to the next $50 schedule line", () => {
    // $4,025 should use the $4,050 row per .04(6)(b).
    const r = lookupBcso(4025, 3);
    expect(r.scheduleAgiUsed).toBe(4050);
    expect(r.source).toBe("schedule");
  });
  it("returns schedule BCSO for $12,500 / 3 children = $1,933", () => {
    const r = lookupBcso(12500, 3);
    expect(r.bcso).toBe(1933);
  });
  it("returns top-of-schedule cap at $28,250 / 3 children = $2,954", () => {
    const r = lookupBcso(28250, 3);
    expect(r.bcso).toBe(2954);
  });
  it("uses above-cap formula above $28,250", () => {
    const r = lookupBcso(79417, 3);
    expect(r.source).toBe("above_cap");
    // $2,954 + (79417 - 28250) × 7.77% = $2,954 + $3,975.68 ≈ $6,930
    expect(Math.round(r.bcso)).toBe(6930);
  });
});

describe("Verification Test 1 — Mid-income 50/50 (CSV scenario)", () => {
  const inputs = {
    ...defaultInputs(),
    parentAGrossMonthly: 8333.33,
    parentBGrossMonthly: 4166.67,
    numChildren: 3,
    parentingType: "equal" as const,
  };

  it("matches schedule lookup at $12,500 combined", () => {
    const out = calculate(inputs);
    expect(out.combinedAGI).toBe(12500);
    expect(out.bcso).toBe(1933);
  });

  it("net presumptive ≈ $644/mo, A → B", () => {
    const out = calculate(inputs);
    expect(out.netPresumptiveSupport).toBe(644);
    expect(out.presumptiveDirection).toBe("parent_a_to_b");
  });

  it("with $300 health (A pays) and $4,500/mo private school (B pays) → ~$3,544 A→B", () => {
    const out = calculate({
      ...inputs,
      healthPremiumMonthly: 300,
      healthPaidBy: "parent_a",
      includePrivateSchool: true,
      privateSchoolAnnual: 4500 * 12,
      privateSchoolPaidBy: "parent_b",
    });
    expect(out.allInDirection).toBe("parent_a_to_b");
    // $644 + ($4500 × 66.67% = $3,000 owed to B) − ($300 × 33.33% = $100 owed to A) = ~$3,544
    expect(Math.abs(out.allInMonthly - 3544)).toBeLessThanOrEqual(2);
  });
});

describe("Verification Test 2 — Above-cap 50/50", () => {
  it("net presumptive ≈ $2,014/mo, A → B (no add-ons)", () => {
    const out = calculate({
      ...defaultInputs(),
      parentAGrossMonthly: 51250,
      parentBGrossMonthly: 28167,
      numChildren: 3,
      parentingType: "equal",
    });
    expect(out.bcsoSource).toBe("above_cap");
    expect(out.bcso).toBe(6930);
    expect(out.netPresumptiveSupport).toBeGreaterThanOrEqual(2010);
    expect(out.netPresumptiveSupport).toBeLessThanOrEqual(2018);
    expect(out.presumptiveDirection).toBe("parent_a_to_b");
  });

  it("flags PCSO over the statutory max when applicable", () => {
    // Same as above but add $7,083/mo private school paid by A → A's share massive
    const out = calculate({
      ...defaultInputs(),
      parentAGrossMonthly: 51250,
      parentBGrossMonthly: 28167,
      numChildren: 3,
      parentingType: "equal",
      includePrivateSchool: true,
      privateSchoolAnnual: 85000,
      privateSchoolPaidBy: "parent_a",
    });
    // Statutory max for 3 children = $4,100.
    expect(out.pcsoStatutoryMax).toBe(4100);
    if (out.pcsoExceedsStatutoryMax) {
      expect(out.pcsoCapNote).not.toBeNull();
      expect(out.pcsoCapNote).toMatch(/private-school/);
    } else {
      expect(out.pcsoCapNote).toBeNull();
    }
    // The old wording must not appear anywhere in warnings.
    expect(out.warnings.some((w) => /exceeds the statutory maximum/i.test(w))).toBe(false);
  });
});

describe("Standard parenting (default 80-day ARP)", () => {
  it("ARP pays full pro-rata BCSO with no adjustment", () => {
    const out = calculate({
      ...defaultInputs(),
      parentAGrossMonthly: 8000,
      parentBGrossMonthly: 4000,
      numChildren: 2,
      parentingType: "standard",
      arpForStandard: "parent_b",
    });
    // Parent B is ARP, so B pays A their pro-rata share of BCSO.
    expect(out.presumptiveDirection).toBe("parent_b_to_a");
    expect(out.parentingTimeBand).toBe("standard");
  });
});

describe("Custom parenting bands", () => {
  it("ARP with 100 days → reduction band", () => {
    const out = calculate({
      ...defaultInputs(),
      parentAGrossMonthly: 6000,
      parentBGrossMonthly: 4000,
      numChildren: 1,
      parentingType: "custom",
      parentADays: 265,
      parentBDays: 100,
    });
    expect(out.parentingTimeBand).toBe("reduction");
    expect(out.variableMultiplier).toBeCloseTo(100 * (2 / 182.5), 4);
  });

  it("ARP with 80 days → neutral band", () => {
    const out = calculate({
      ...defaultInputs(),
      parentAGrossMonthly: 6000,
      parentBGrossMonthly: 4000,
      numChildren: 1,
      parentingType: "custom",
      parentADays: 285,
      parentBDays: 80,
    });
    expect(out.parentingTimeBand).toBe("neutral");
  });

  it("ARP with 60 days → increase band", () => {
    const out = calculate({
      ...defaultInputs(),
      parentAGrossMonthly: 6000,
      parentBGrossMonthly: 4000,
      numChildren: 1,
      parentingType: "custom",
      parentADays: 305,
      parentBDays: 60,
    });
    expect(out.parentingTimeBand).toBe("increase");
  });
});

describe("Special Expenses 7% threshold", () => {
  it("monthly special expenses below 7% of BCSO → no deviation", () => {
    const out = calculate({
      ...defaultInputs(),
      parentAGrossMonthly: 8333.33,
      parentBGrossMonthly: 4166.67,
      numChildren: 3,
      parentingType: "equal",
      includeSpecialExpenses: true,
      specialExpensesAnnual: 100 * 12, // 7% of $1,933 = $135.31/mo
      specialExpensesPaidBy: "parent_a",
    });
    expect(out.specialExpensesIncludedAsDeviation).toBe(0);
  });

  it("monthly special expenses above 7% → deviation = full amount, Rule .07(2)(d)2", () => {
    const out = calculate({
      ...defaultInputs(),
      parentAGrossMonthly: 8333.33,
      parentBGrossMonthly: 4166.67,
      numChildren: 3,
      parentingType: "equal",
      includeSpecialExpenses: true,
      specialExpensesAnnual: 500 * 12, // over $135.31, so all $500 counts
      specialExpensesPaidBy: "parent_a",
    });
    expect(out.specialExpensesIncludedAsDeviation).toBe(500);
  });

  it("waive threshold → full amount is deviation", () => {
    const out = calculate({
      ...defaultInputs(),
      parentAGrossMonthly: 8333.33,
      parentBGrossMonthly: 4166.67,
      numChildren: 3,
      parentingType: "equal",
      includeSpecialExpenses: true,
      specialExpensesAnnual: 100 * 12,
      specialExpensesWaiveThreshold: true,
      specialExpensesPaidBy: "parent_a",
    });
    expect(out.specialExpensesIncludedAsDeviation).toBe(100);
  });
});

describe("Means-tested only", () => {
  it("zeros out the order", () => {
    const out = calculate({
      ...defaultInputs(),
      parentAGrossMonthly: 8000,
      parentBGrossMonthly: 4000,
      numChildren: 2,
      parentBMeansTestedOnly: true,
      parentingType: "standard",
    });
    expect(out.allInMonthly).toBe(0);
  });
});

describe("Sole / near-sole custody (TN)", () => {
  const base = {
    ...defaultInputs(),
    parentAGrossMonthly: 6000,
    parentBGrossMonthly: 4000,
    numChildren: 2,
  };

  it("365/0 puts ARP in the 'increase' band with a ~18.6% bump", () => {
    const out = calculate({
      ...base,
      parentingType: "custom",
      parentADays: 0,
      parentBDays: 365,
    });
    // A has 0 days → A is ARP → A pays B.
    expect(out.presumptiveDirection).toBe("parent_a_to_b");
    // Expected: proRataA × (1 + 69/365). Rule 1240-02-04-.04(7)(i) counts each
    // day less than 69.
    const expected = out.bcso * out.piA * (1 + 69 / 365);
    expect(out.netPresumptiveSupport).toBe(Math.round(expected));
  });

  it("is symmetric when flipped 0/365 with equal incomes", () => {
    const equalIncome = { ...base, parentAGrossMonthly: 5000, parentBGrossMonthly: 5000 };
    const a = calculate({
      ...equalIncome,
      parentingType: "custom",
      parentADays: 0,
      parentBDays: 365,
    });
    const b = calculate({
      ...equalIncome,
      parentingType: "custom",
      parentADays: 365,
      parentBDays: 0,
    });
    expect(a.presumptiveDirection).toBe("parent_a_to_b");
    expect(b.presumptiveDirection).toBe("parent_b_to_a");
    expect(b.netPresumptiveSupport).toBe(a.netPresumptiveSupport);
  });

  it("standard 285/80 preset matches custom 285/80", () => {
    const std = calculate({
      ...base,
      parentingType: "standard",
      arpForStandard: "parent_b",
    });
    const cus = calculate({
      ...base,
      parentingType: "custom",
      parentADays: 285,
      parentBDays: 80,
    });
    expect(cus.netPresumptiveSupport).toBe(std.netPresumptiveSupport);
    expect(cus.presumptiveDirection).toBe(std.presumptiveDirection);
  });

  // Resolved per docs/TN_Floor_SSR_Resolution.md: rule text (.04(12)) and the
  // DHS Worksheet Guide agree that the $100 minimum applies when SSR collapses
  // the obligor's pro-rata BCSO to $0. None of the .04(12)(b) exceptions
  // (SSI-only income, federal benefit, PTA-driven reduction) is triggered.
  // At 0 days the 69-day increase then goes on top of the lesser share, per
  // Rule .04(7)(i)2 and Lines 5a and 5b.
  it("low-income obligor at 0 days pays the lesser share plus the 69-day increase", () => {
    const out = calculate({
      ...defaultInputs(),
      parentAGrossMonthly: 500,
      parentBGrossMonthly: 4000,
      numChildren: 1,
      parentingType: "custom",
      parentADays: 0,
      parentBDays: 365,
    });
    // The plain share (one ninth of the BCSO) is under the $100 shaded cell.
    const share = lookupBcso(4500, 1).bcso / 9;
    expect(share).toBeLessThan(100);
    expect(out.ssrApplied).toBe(false);
    expect(out.netPresumptiveSupport).toBe(Math.round(share * (1 + 69 / 365)));
    expect(out.allInMonthly).toBe(Math.max(100, Math.round(share * (1 + 69 / 365))));
    expect(out.allInDirection).toBe("parent_a_to_b");
  });
});

describe("TN rule check, December 29, 2026", () => {
  const run = (o: Partial<ReturnType<typeof defaultInputs>>) =>
    calculate({ ...defaultInputs(), ...o });

  it("Rule .04(12)(b)3: no $100 minimum when parenting time brings it under $100", () => {
    const out = run({
      parentAGrossMonthly: 4000,
      parentBGrossMonthly: 3800,
      parentingType: "equal",
    });
    expect(out.allInMonthly).toBe(25);
    expect(out.minimumOrderApplied).toBe(false);
  });

  it("Rule .04(12)(a): the $100 minimum still applies without a parenting-time credit", () => {
    const out = run({
      parentAGrossMonthly: 300,
      parentBGrossMonthly: 9000,
      arpForStandard: "parent_a",
    });
    expect(out.allInMonthly).toBe(100);
  });

  it("Rule .04(12)(b)1: SSI zeroes the order only when the payor receives it", () => {
    const base = {
      parentAGrossMonthly: 4000,
      parentBGrossMonthly: 0,
      arpForStandard: "parent_a" as const,
    };
    const plain = run(base).allInMonthly;
    expect(plain).toBeGreaterThan(700);
    expect(run({ ...base, parentBMeansTestedOnly: true }).allInMonthly).toBe(plain);
    expect(run({ ...base, parentAMeansTestedOnly: true }).allInMonthly).toBe(0);
  });

  it("Rule .07(2)(g): the cap check nets out what the payor already pays directly", () => {
    const out = run({
      parentAGrossMonthly: 65000,
      parentBGrossMonthly: 20000,
      numChildren: 3,
      arpForStandard: "parent_a",
      healthPremiumMonthly: 300,
      healthPaidBy: "parent_a",
    });
    expect(out.allInMonthly).toBe(5560);
    expect(out.pcsoExcessOverCap).toBe(1460);
  });

  it("Rule .03(4)(b)2(iii): the shaded cell itself sets the BCSO", () => {
    const out = run({
      parentAGrossMonthly: 1100,
      parentBGrossMonthly: 4000,
      numChildren: 2,
      arpForStandard: "parent_a",
    });
    expect(out.ssrApplied).toBe(true);
    expect(out.netPresumptiveSupport).toBe(162);
  });

  it("Rule .04(3)(a)5(i): a child's benefit counts as that parent's income, then comes off", () => {
    const base = {
      parentAGrossMonthly: 2000,
      parentBGrossMonthly: 3000,
      arpForStandard: "parent_b" as const,
    };
    const out = run({ ...base, parentBFederalBenefit: 300 });
    const same = run({ ...base, parentBGrossMonthly: 3300 });
    expect(out.parentBAGI).toBe(3300);
    expect(out.netPresumptiveSupport).toBe(same.netPresumptiveSupport);
    expect(out.allInMonthly).toBe(same.allInMonthly - 300);
  });

  it("Rule .04(7)(i)2: at 68 days or fewer the increase also goes on the reserve share", () => {
    const base = { parentAGrossMonthly: 1100, parentBGrossMonthly: 4000, numChildren: 2 };
    const out = run({ ...base, parentingType: "custom", parentADays: 0, parentBDays: 365 });
    expect(out.ssrApplied).toBe(true);
    // Shaded cell is $162 (tested above); 162 x (1 + 69/365).
    expect(out.netPresumptiveSupport).toBe(193);
  });

  it("Rule .04(12)(a) and Line 15: the $100 minimum is tested on the whole order", () => {
    const base = {
      parentAGrossMonthly: 300,
      parentBGrossMonthly: 9000,
      arpForStandard: "parent_a" as const,
    };
    const plain = run(base);
    expect(plain.minimumOrderApplied).toBe(true);
    // Parent B pays $3,000 child care, so Parent A's order is already over $100.
    const out = run({ ...base, childcareMonthly: 3000, childcarePaidBy: "parent_b" });
    expect(out.minimumOrderApplied).toBe(false);
    expect(
      Math.abs(out.allInMonthly - (out.netPresumptiveSupport + out.addOnsTotalFromA)),
    ).toBeLessThanOrEqual(1);
  });
});
