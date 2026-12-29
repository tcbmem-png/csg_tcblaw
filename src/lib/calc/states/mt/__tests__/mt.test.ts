import { describe, expect, it } from "vitest";
import { TX_TAX } from "../../tx/calc";
import { calculateMt, MT_MINIMUM, MT_SOLA, MT_TABLES, mtMinimum, mtTaxes } from "../calc";

/** Untaxed income keeps the arithmetic below checkable by hand. */
const p = (a: number, b: number, daysB: number[], more: object = {}, moreA: object = {}) =>
  calculateMt({ a: { untaxed: a, ...moreA }, b: { untaxed: b, ...more }, daysB });

describe("Montana tables", () => {
  it("follows the rules that make them, ARM 37.62.110, .114, .121", () => {
    /** 2026 federal poverty line for one, $15,960. */
    expect(MT_TABLES.personal).toBe(15960 * 1.3);
    let sum = 0;
    [0.3, 0.2, 0.2, 0.1, 0.1, 0.1, 0.1, 0.1].forEach((rate, n) => {
      sum += rate;
      expect(Math.abs(MT_TABLES.primary[n] - MT_TABLES.personal * sum)).toBeLessThan(1.01);
      expect(Math.abs(MT_TABLES.otherChildren[n] - MT_TABLES.primary[n] / 2)).toBeLessThan(1.01);
    });
    expect(MT_TABLES.standardTravel).toBe(2000 * MT_TABLES.mile);
    expect(MT_SOLA).toHaveLength(8);
    expect(MT_MINIMUM).toHaveLength(12);
  });
  it("estimates taxes for a single person, ARM 37.62.110(1)(d)", () => {
    const taxable = 40000 - TX_TAX.standardDeduction;
    expect(mtTaxes({ wages: 40000 })).toEqual({
      federal: Math.round(1280 + (taxable - 12800) * 0.12),
      state: Math.round(taxable * 0.047),
      payroll: 3060,
    });
    const high = 100000 - TX_TAX.standardDeduction;
    expect(mtTaxes({ wages: 100000 }).state).toBe(
      Math.round(65000 * 0.047 + (high - 65000) * 0.054),
    );
  });
  it("uses known taxes instead", () => {
    const r = calculateMt({ a: {}, b: { wages: 50000, taxes: 7000 }, daysB: [0] });
    expect(r.after.b).toBe(43000);
  });
});

describe("Worksheet A", () => {
  it("adds the share and the standard of living amount", () => {
    /** 40,748 less 20,748 is 20,000 each. Half of 6,224 is 3,112. 14% of 16,888 is 2,364. */
    const r = p(40748, 40748, [0]);
    expect(r.part.b).toBe(3112);
    expect(r.sola.b).toBe(2364);
    expect(r.gross.b).toBe(5476);
    expect(r).toMatchObject({ payer: "b", support: 456, kind: "sole" });
  });
  it("uses 12% when it is higher, ARM 37.62.126(1)(b)", () => {
    /** 23,000 after deductions: 2,252 available, 12% is 2,760. */
    const r = p(40748, 23000, [0]);
    expect(r.minimum.b).toBe(2760);
    expect(r).toMatchObject({ support: 230, floor: { b: 1 } });
    expect(r.counted.b).toBe(2760);
  });
  it("steps the minimum down below the personal allowance, Worksheet C", () => {
    expect(mtMinimum(20748 * 0.25)).toBe(0);
    expect(mtMinimum(20748)).toBe(2282);
    expect(mtMinimum(10374)).toBe(415);
    expect(p(40748, 5000, [0]).support).toBe(0);
  });
  it("adds costs and credits the parent who pays them, ARM 37.62.123", () => {
    const r = p(40748, 40748, [0], { health: 1200 }, { childCare: 6000 });
    /** Needs 13,424, half is 6,712. 14% of 13,288 is 1,860. Less 1,200 is 7,372. */
    expect(r.net.b).toBe(7372);
    expect(r.support).toBe(614);
  });
  it("takes travel past $1,450 off the standard of living income, ARM 37.62.130", () => {
    const r = p(40748, 40748, [0], { miles: 6000 });
    expect(r.travel.b).toBe(2900);
    expect(r.sola.b).toBe(1958);
  });
  it("rounds each child's month, then adds, ARM 37.62.134(2)(a)", () => {
    const r = p(40748, 40748, [0, 0, 0]);
    expect(r.support).toBe(3 * Math.round(r.net.b / 36));
  });
});

describe("Worksheet B", () => {
  it("does nothing at 110 days and takes 0.69% a day after that", () => {
    expect(p(40748, 40748, [110]).support).toBe(456);
    /** 146 days: 5,476 less 24.84% is 4,116. 219 days: 5,476 less 75.21% is 1,357. */
    expect(p(40748, 40748, [146])).toMatchObject({ kind: "shared", support: 230, payer: "b" });
  });
  it("nets to zero at equal time and equal income", () => {
    expect(p(50000, 50000, [182.5]).support).toBe(0);
  });
  it("never charges more than the parent's own amount, line 11", () => {
    const r = p(40748, 40748, [150], {}, { childCare: 20000 });
    expect(r.kids[0].yearly).toBeLessThanOrEqual(r.net.b);
  });
  it("sets split homes against each other", () => {
    const r = p(40748, 60748, [0, 365]);
    expect(r.kind).toBe("split");
    expect(r.kids.map((k) => k.from)).toEqual(["b", "a"]);
    expect(r.support).toBe(r.kids[0].monthly - r.kids[1].monthly);
    expect(p(50000, 50000, [0, 365]).support).toBe(0);
  });
  it("reverses when the parents trade places", () => {
    for (const d of [0, 100, 150, 200, 300]) {
      const one = p(35000, 70000, [d, 40]);
      const two = p(70000, 35000, [365 - d, 325]);
      expect(two.support).toBe(one.support);
      if (one.support > 0) expect(two.payer).toBe(one.payee);
    }
  });
});
