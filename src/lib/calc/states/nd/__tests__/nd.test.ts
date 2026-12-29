import { describe, expect, it } from "vitest";
import rows from "../schedule.rows.json";
import { calculateNd, ndNetIncome, ndObligation, ndRoundIncome, ndSchedule } from "../calc";

describe("North Dakota, N.D. Admin. Code ch. 75-02-04.1", () => {
  it("holds the § 10 schedule", () => {
    expect(rows).toHaveLength(243);
    expect(rows[0]).toEqual([0, 0, 0, 0, 0, 0]);
    expect(rows[242]).toEqual([3500, 4250, 5000, 5500, 6000, 6500]);
    // Between $1,600 and $10,000, and above that for two or more children, every
    // printed amount is a point on a straight line. A copying slip would leave it.
    const straight = (from: number, to: number, c: number) => {
      const [r0, r1] = [(from - 800) / 100, (to - 800) / 100];
      for (let r = r0; r <= r1; r++) {
        const line = rows[r0][c] + ((rows[r1][c] - rows[r0][c]) * (r - r0)) / (r1 - r0);
        expect(Math.abs(rows[r][c] - line), `row ${800 + r * 100}, ${c + 1}`).toBeLessThan(1);
      }
    };
    for (let c = 0; c < 6; c++) {
      straight(900, 1300, c);
      straight(1300, 1600, c);
      straight(1600, 10000, c);
      if (c > 0) straight(10000, 25000, c);
    }
    // For one child above $10,000 the share falls evenly to 14 percent.
    for (let x = 10100; x <= 25000; x += 100)
      expect(rows[(x - 800) / 100][0]).toBe(Math.round((x * (19 - x / 5000)) / 100 + 1e-9));
  });

  it("rounds income to the hundred, § 02(5)", () => {
    expect(ndRoundIncome(2449.99)).toBe(2400);
    expect(ndRoundIncome(2450)).toBe(2500);
    expect(ndSchedule(2450, 1)).toBe(511);
    expect(ndSchedule(700, 3)).toBe(0);
    expect(ndSchedule(90000, 8)).toBe(6500);
  });

  it("works net income by the year, § 01(6)", () => {
    // $60,000: taxable 43,400; tax 1,280 + 3,672 = 4,952; state 545; payroll 4,590.
    const r = ndNetIncome({ income: 5000 });
    expect(r.federalTax * 12).toBeCloseTo(4952, 6);
    expect(r.stateTax * 12).toBeCloseTo(545, 6);
    expect(r.payrollTax * 12).toBeCloseTo(4590, 6);
    expect(r.net).toBe(4159);
    // Untaxed income changes nothing but the total.
    expect(ndNetIncome({ income: 5000, untaxedIncome: 300 }).net).toBe(4459);
    expect(ndNetIncome({ income: 5000, insurance: 100, otherDeductions: 59 }).net).toBe(4000);
    // Self-employment: 92.35 percent, both halves, half of it off taxable income.
    expect(ndNetIncome({ income: 5000, selfEmployed: true }).payrollTax * 12).toBeCloseTo(8478, 6);
  });

  it("averages for other families, § 06.1", () => {
    // $4,000, two children here, one at home: 1131; 4000 - 748 = 3252, so 3300: 932.
    const r = ndObligation({ netOverride: 4000, childrenAtHome: 1 }, 2, 0);
    expect(r.otherFamilies).toEqual({ reduction: 748, netAfter: 3252, second: 932 });
    expect(r.amount).toBe(1032);
    // One other order for two children and one child at home.
    const s = ndObligation({ netOverride: 4000, childrenAtHome: 1, otherOrders: [2] }, 1, 0);
    expect(s.otherFamilies).toEqual({ reduction: 1879, netAfter: 2121, second: 447 });
    expect(s.amount).toBe(598);
    // Never below a dollar in the second step.
    expect(ndObligation({ netOverride: 900, childrenAtHome: 3 }, 1, 0).otherFamilies?.second).toBe(
      1,
    );
  });

  it("adjusts past 100 overnights, § 08.1", () => {
    expect(ndObligation({ netOverride: 4000, overnights: 100 }, 2, 0).amount).toBe(1131);
    // 1131 / 2 = 566; times (365 - 48) / 365 = 492 each.
    const r = ndObligation({ netOverride: 4000, overnights: 150 }, 2, 0);
    expect(r.extended).toBe(true);
    expect(r.amount).toBe(984);
  });

  it("offsets split and equal residential responsibility, §§ 03, 08.2", () => {
    const parents = { a: { netOverride: 5000 }, b: { netOverride: 3000 } };
    const equal = calculateNd({ ...parents, withA: 0, withB: 0, equal: 2 });
    expect(equal.netFromA).toBe(1415 - 846);
    const split = calculateNd({ ...parents, withA: 2, withB: 1, equal: 0 });
    expect(split.netFromA).toBe(907 - 846);
    // One child with B, one equal: A for two, B for one.
    const mixed = calculateNd({ ...parents, withA: 0, withB: 1, equal: 1 });
    expect(mixed.netFromA).toBe(1415 - 590);
    // No parenting-time adjustment for equal time.
    const nights = { a: { netOverride: 5000, overnights: 182 }, b: { netOverride: 3000 } };
    expect(calculateNd({ ...nights, withA: 0, withB: 0, equal: 2 }).netFromA).toBe(569);
  });

  it("leaves the other parent's income out of an ordinary case", () => {
    const r = calculateNd({
      a: { netOverride: 9000 },
      b: { netOverride: 3000 },
      withA: 1,
      withB: 0,
      equal: 0,
    });
    expect(r.a).toBeNull();
    expect(r.netFromA).toBe(-590);
  });
});
