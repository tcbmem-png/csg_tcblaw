import { describe, expect, it } from "vitest";
import { defaultMSOtherParent, msEqualCustody, otherParentMonthlyAGI } from "../equal-custody";

describe("Mississippi equal custody, Miss. Code Ann. § 93-5-24(2)(c)", () => {
  it("the higher-AGI parent pays the difference of the two awards", () => {
    // 20% of $5,000 = $1,000; 20% of $3,000 = $600.
    const r = msEqualCustody(5000, 3000, 2);
    expect([r.firstAward, r.secondAward, r.difference]).toEqual([1000, 600, 400]);
    expect(r.payor).toBe("first");
    expect(r.needsFinding).toBe(false);
    expect(msEqualCustody(3000, 5000, 2)).toMatchObject({ difference: 400, payor: "second" });
  });
  it("equal incomes owe nothing", () => {
    expect(msEqualCustody(4000, 4000, 1)).toMatchObject({ difference: 0, payor: "none" });
  });
  it("flags incomes outside $10,000 to $100,000 a year", () => {
    expect(msEqualCustody(9000, 3000, 1).needsFinding).toBe(true);
    expect(msEqualCustody(3000, 800, 1).needsFinding).toBe(true);
  });
  it("takes the same deductions as the first parent", () => {
    expect(
      otherParentMonthlyAGI({
        ...defaultMSOtherParent(),
        annualGross: 60000,
        annualTaxes: 6000,
        annualSocialSecurity: 4590,
        inHomeChildrenDeductionMonthly: 100,
      }),
    ).toBeCloseTo((60000 - 6000 - 4590) / 12 - 100, 6);
  });
});
