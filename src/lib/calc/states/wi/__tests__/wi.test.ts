import { describe, expect, it } from "vitest";
import {
  calculateWi,
  WI_LOW_INCOME,
  wiLowIncome,
  wiLowIncomeRow,
  wiRates,
  type WiInputs,
} from "../calc";

const run = (o: Partial<WiInputs>) =>
  calculateWi({ incomeA: 0, incomeB: 0, withA: 0, withB: 0, shared: 0, ...o });

describe("Wisconsin, ch. DCF 150", () => {
  it("uses the percentage standard", () => {
    expect([1, 2, 3, 4, 5, 6].map((n) => wiRates(n)[0])).toEqual([17, 25, 29, 31, 34, 34]);
    expect(run({ incomeB: 4000, withA: 2 }).netFromA).toBe(-1000);
  });

  it("holds Appendix C as printed", () => {
    // Guards the copying: each amount is its row's income times a share of the
    // standard rate that steps from 66 to 100 percent, to the dollar.
    expect(WI_LOW_INCOME.upTo).toHaveLength(29);
    WI_LOW_INCOME.upTo.forEach((upTo, r) =>
      [1, 2, 3, 4, 5].forEach((n) => {
        const worked = (upTo * wiRates(n)[0] * (0.66 + (0.34 * r) / 28)) / 100;
        const off = Math.abs(wiLowIncomeRow(r, n).amount - worked);
        expect(off, `row ${r + 1}, ${n}`).toBeLessThan(0.6);
      }),
    );
    expect(wiLowIncome(997, 1)).toBeNull();
    expect(wiLowIncome(2032, 1)).toBeNull();
    expect(wiLowIncome(1960, 1)?.amount).toBe(335);
    expect(run({ incomeB: 1500, withA: 1, useLowIncome: true }).netFromA).toBe(-212);
    expect(run({ incomeB: 1500, withA: 1 }).netFromA).toBe(-255);
  });

  it("applies the reduced high-income percentages only when asked", () => {
    // 7,000 x 17% + 5,500 x 14% + 2,500 x 10%.
    expect(run({ incomeB: 15000, withA: 1, useHighIncome: true }).netFromA).toBe(-2210);
    expect(run({ incomeB: 15000, withA: 1 }).netFromA).toBe(-2550);
  });

  it("works out the rule's shared-placement facts", () => {
    // Two children; A 2,000 and 60%, B 3,000 and 40%.
    // A: 500 x 1.5 x 40% = 300. B: 750 x 1.5 x 60% = 675.
    const r = run({ incomeA: 2000, incomeB: 3000, shared: 2, sharedPercentA: 60 });
    expect([r.sharedA, r.sharedB, r.netFromA]).toEqual([300, 675, -375]);
  });

  it("holds shared placement to the percentage standard", () => {
    // 4,000 x 17% x 1.5 x 75% = 765, more than 680.
    const r = run({ incomeB: 4000, shared: 1, sharedPercentA: 75 });
    expect([r.netFromA, r.limitedTo]).toEqual([-680, 680]);
  });

  it("matches the rule's split-placement example", () => {
    const r = run({ incomeA: 2000, incomeB: 3000, withA: 2, withB: 1 });
    expect([r.primaryA, r.primaryB, r.netFromA]).toEqual([193.4, 580.2, -386.8]);
  });

  it("matches the rule's combined split and shared example", () => {
    const r = run({ incomeA: 2000, incomeB: 3000, withA: 2, shared: 1, sharedPercentA: 30 });
    expect([r.sharedA, r.primaryB, r.sharedB]).toEqual([203.07, 580.2, 130.55]);
    expect(r.netFromA).toBe(-507.68);
  });

  it("subtracts support for earlier children first", () => {
    expect(run({ incomeB: 3000, earlierB: 450, withA: 1 }).netFromA).toBe(-433.5);
  });
});
