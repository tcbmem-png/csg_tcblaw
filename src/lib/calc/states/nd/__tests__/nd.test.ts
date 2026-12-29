import { describe, expect, it } from "vitest";
import rows from "../schedule.rows.json";
import {
  calculateNd,
  ndFederalTax,
  ndNetIncome,
  ndObligation,
  ndRoundIncome,
  ndSchedule,
  type NdTax,
} from "../calc";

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
    // $60,000: taxable 43,900, table row 5,023; state 553; payroll 4,590.
    const r = ndNetIncome({ income: 5000 });
    expect(r.federalTax * 12).toBeCloseTo(5023, 6);
    expect(r.stateTax * 12).toBeCloseTo(553, 6);
    expect(r.payrollTax * 12).toBeCloseTo(4590, 6);
    expect(r.net).toBe(4153);
    // Untaxed income changes nothing but the total.
    expect(ndNetIncome({ income: 5000, untaxedIncome: 300 }).net).toBe(4453);
    expect(ndNetIncome({ income: 5000, insurance: 100, otherDeductions: 53 }).net).toBe(4000);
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
    // 1131 / 2 = 565.50; (365 - 48) / 365 = 0.87; 491.98 each.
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

  it("reads the IRS tax table, Publication 1040 (2026)", () => {
    expect(ndFederalTax(2010)).toBe(201);
    expect(ndFederalTax(43900)).toBe(5023);
    expect(ndFederalTax(50399)).toBe(5797);
    expect(ndFederalTax(50400)).toBe(5806);
    expect(ndFederalTax(99950)).toBe(16707);
  });
});

/**
 * The state's guidelinescalculator.xlsm (hhs.nd.gov, file dated December 31, 2025),
 * its formulas written out by hand with its own 2025 figures. Cell names are the file's.
 */
describe("North Dakota against the formulas in the state's spreadsheet", () => {
  const TAX_2025: NdTax = {
    year: 2025,
    standardDeduction: 15750,
    brackets: [
      [0, 0.1],
      [11925, 0.12],
      [48475, 0.22],
      [103350, 0.24],
      [197300, 0.32],
      [250525, 0.35],
      [626350, 0.37],
    ],
    socialSecurityWageBase: 176100,
  };
  const round = (n: number, d = 0) => Math.round(n * 10 ** d + 1e-6) / 10 ** d;
  const lookup = (net: number, n: number) => {
    const row = net > 25000 ? 25000 : net < 100 ? 100 : round(net / 100) * 100;
    return row < 800 ? 0 : rows[(row - 800) / 100][Math.min(n, 6) - 1];
  };
  /** Rates!Q15 and Q19. */
  const sheetTax = (q6: number) => {
    const q15 =
      q6 === 0
        ? 0
        : q6 < 5
          ? 2.5
          : q6 < 15
            ? 10
            : q6 < 25
              ? 20
              : q6 < 3000
                ? 25 * Math.floor(q6 / 25) + 12.5
                : 50 * Math.floor(q6 / 50) + 25;
    if (q6 < 11925) return round(q15 * 0.1);
    if (q6 < 48475) return round((q15 - 11925) * 0.12 + 1192.5);
    if (q6 < 100000) return round((q15 - 48475) * 0.22 + 5578.5);
    if (q6 < 103350) return round((q6 - 48475) * 0.22 + 5578.5);
    if (q6 < 197300) return round((q6 - 103350) * 0.24 + 17651);
    if (q6 < 250525) return round((q6 - 197300) * 0.32 + 40199);
    if (q6 < 626350) return round((q6 - 250525) * 0.35 + 57231);
    return round((q6 - 626350) * 0.37 + 188769.75);
  };
  /** Wks1 I35 to I39 and K49, Wks2 I1. */
  const sheetNet = (monthly: number, self: boolean) => {
    const k = monthly * 12;
    let tax: number;
    let h12 = 0;
    if (self) {
      const s = k * 0.9235;
      tax =
        s < 400
          ? 0
          : s < 176100
            ? s * 0.124 + s * 0.029
            : s < 200000
              ? 176100 * 0.124 + s * 0.029
              : 176100 * 0.124 + 200000 * 0.029 + (s - 200000) * 0.038;
      // The user types this one in: half the tax, without the extra 0.9 percent.
      h12 = s < 400 ? 0 : round((Math.min(s, 176100) * 0.124 + s * 0.029) / 2);
    } else {
      tax =
        k < 176100
          ? k * 0.062 + k * 0.0145
          : k < 200000
            ? 176100 * 0.062 + k * 0.0145
            : 176100 * 0.062 + 200000 * 0.0145 + (k - 200000) * 0.0235;
    }
    const federal = sheetTax(Math.max(0, k - h12 - 15750));
    return round((k - federal - round(federal * 0.11) - round(tax)) / 12);
  };

  it("net income, wages and self-employment, $0 to $60,000 a month", () => {
    for (let m = 0; m <= 60000; m += 137)
      for (const selfEmployed of [false, true])
        expect(ndNetIncome({ income: m, selfEmployed }, TAX_2025).net, `${m} ${selfEmployed}`).toBe(
          Math.max(0, sheetNet(m, selfEmployed)),
        );
  });

  it("Schedule C, other families, and Schedule D, overnights", () => {
    for (let net = 1000; net <= 26000; net += 379)
      for (const [n, home, order, nights] of [
        [1, 0, 0, 120],
        [2, 1, 0, 0],
        [3, 0, 2, 150],
        [2, 2, 1, 181],
        [7, 0, 0, 101],
      ]) {
        const i6 = lookup(net, n);
        const others = (home ? lookup(net, home) : 0) + (order ? lookup(net, order) : 0);
        const g44 = lookup(Math.max(0, net - others), n);
        const before = home || order ? round((i6 + g44) / 2) : i6;
        let expected = before;
        if (nights > 100) {
          const l16 = round(before / n, 2);
          const d29 = round((365 - round(nights * 0.32)) / 365, 2);
          expected = round((Math.floor(l16 * d29 * 100 + 1e-6) / 100) * n);
        }
        const r = ndObligation(
          { netOverride: net, childrenAtHome: home, otherOrders: [order], overnights: nights },
          n,
          0,
        );
        // The rule's $1 floor, § 06.1(4)(c), is not in the spreadsheet.
        expect(
          Math.abs(r.amount - expected),
          `${net} ${n} ${home} ${order} ${nights}`,
        ).toBeLessThan(g44 === 0 && (home || order) ? 2 : 0.001);
      }
  });
});
