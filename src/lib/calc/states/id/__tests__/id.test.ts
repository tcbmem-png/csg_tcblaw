import { describe, expect, it } from "vitest";
import { calculateId, ID_BANDS, ID_RATES, idIncome, idOneSchedule, idSchedule } from "../calc";

const run = (
  a: number,
  b: number,
  c: { withA?: number; withB?: number; shared?: number; nightsWithA?: number },
) =>
  calculateId({
    a: { gross: a },
    b: { gross: b },
    withA: 0,
    withB: 0,
    shared: 0,
    nightsWithA: 0,
    ...c,
  });

describe("Idaho R. Fam. Law P. 120", () => {
  it("matches the monthly amounts the rule prints for each full band", () => {
    const printed = [
      [150, 142, 125, 117, 108, 200, 150, 100, 83, 83],
      [217, 208, 192, 183, 167, 283, 217, 150, 133, 133],
      [250, 242, 225, 217, 200, 333, 267, 200, 183, 183],
      [275, 267, 250, 242, 225, 367, 300, 233, 217, 217],
      [300, 292, 275, 267, 250, 400, 333, 267, 250, 250],
    ];
    expect(ID_BANDS.reduce((x, y) => x + y)).toBe(440000);
    printed.forEach((row, k) => {
      expect(ID_RATES[k]).toHaveLength(ID_BANDS.length);
      let top = 0;
      let sum = 0;
      row.forEach((amount, i) => {
        top += ID_BANDS[i];
        sum += amount;
        expect(idSchedule(top / 12, k + 1), `${k + 1} children, ${top}`).toBe(sum);
      });
    });
    expect(idSchedule(50000, 2)).toBe(idSchedule(440000 / 12, 2));
  });

  it("works the rule's own example, (i)(3)(B)", () => {
    // $25,000 and $10,000, two children: $709 together, $506 from the higher earner.
    const r = run(25000 / 12, 10000 / 12, { withB: 2 });
    expect(r.schedule).toBe(709);
    expect(r.support).toBe(506);
    expect(r.payer).toBe("a");
  });

  it("works the rule's example for another child at home, endnote 3", () => {
    expect(idIncome({ gross: 1800, otherChildren: 1 })).toMatchObject({
      otherChildren: 312,
      net: 1488,
    });
  });

  it("shares custody past 25 percent of the overnights, (i)(4)", () => {
    expect(idOneSchedule(2, 91)).toMatchObject({ withB: 2, shared: 0 });
    expect(idOneSchedule(2, 92)).toMatchObject({ withB: 0, shared: 2 });
    expect(idOneSchedule(2, 273)).toMatchObject({ withA: 0, shared: 2 });
    expect(idOneSchedule(2, 274)).toMatchObject({ withA: 2, shared: 0 });
    // $60,000 and $36,000, one child, 146 nights (40 percent) with A.
    // Schedule: 150+142+125+117+108+200+150+ (6% of 6,000 = 30) = 1,022.
    const r = run(5000, 3000, { shared: 1, nightsWithA: 146 });
    expect(r.schedule).toBe(1022);
    expect(r.owedByA).toBeCloseTo(1022 * 1.5 * 0.625 * 0.6, 6);
    expect(r.owedByB).toBeCloseTo(1022 * 1.5 * 0.375 * 0.4, 6);
    expect(r.support).toBe(345);
  });

  it("never passes what the payer would owe with every child in the other home", () => {
    const r = run(6000, 200, { shared: 2, nightsWithA: 95 });
    expect(r.capped).toBe(true);
    expect(r.support).toBe(Math.round((r.schedule * 6000) / 6200));
  });

  it("splits custody the way (i)(6)(B) describes", () => {
    // Three children, two with A and one with B. One in each home at 1.5.
    const r = run(4000, 4000, { withA: 2, withB: 1 });
    const each = r.schedule / 3;
    expect(r.owedByA).toBeCloseTo(0.5 * each * 1.5, 6);
    expect(r.owedByB).toBeCloseTo(0.5 * each * 2.5, 6);
    expect(r.payer).toBe("b");
  });

  it("handles a mix, as on worksheet CAO FL 1-12", () => {
    // One child with B, one shared evenly.
    const r = run(4000, 2000, { withB: 1, shared: 1, nightsWithA: 182.5 });
    const each = r.schedule / 2;
    expect(r.owedByA).toBeCloseTo((2 / 3) * each * 1.75, 6);
    expect(r.owedByB).toBeCloseTo((1 / 3) * each * 0.75, 6);
  });

  it("presumes $50 a child at least, (c)(4)", () => {
    const r = run(100, 3000, { withB: 2 });
    expect(r.minimum).toBe(true);
    expect(r.support).toBe(100);
    expect(run(0, 3000, { withB: 1 })).toMatchObject({ support: 50, payer: "a" });
  });

  it("shares child care and insurance by income, (g)(1), (4)", () => {
    const r = calculateId({
      a: { gross: 3000 },
      b: { gross: 1000, childCare: 400, insurance: 0 },
      withA: 0,
      withB: 1,
      shared: 0,
      nightsWithA: 0,
    });
    expect(r.costsFromA).toBeCloseTo(300, 6);
  });
});
