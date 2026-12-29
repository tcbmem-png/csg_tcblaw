import { describe, expect, it } from "vitest";
import { calculateCo, coCredit, coReserve, coSchedule, coWage } from "../calc";
import { CO_SCHEDULE, CO_TIME } from "../scale";

const on = "2026-12-29";
const p = (
  a: number,
  b: number,
  children: number,
  nightsB = 0,
  more: Partial<Parameters<typeof calculateCo>[0]> = {},
) => calculateCo({ a: { gross: a }, b: { gross: b }, children, nightsB, on, ...more });

describe("Colorado tables, C.R.S. § 14-10-115(7)(b), (8)(h)", () => {
  it("has 800 rows that never fall and a full year of credits", () => {
    expect(CO_SCHEDULE).toHaveLength(800);
    expect(CO_SCHEDULE[0]).toEqual([11, 17, 20, 23, 25, 27]);
    CO_SCHEDULE.forEach((row, i) => {
      if (i) row.forEach((v, c) => expect(v).toBeGreaterThanOrEqual(CO_SCHEDULE[i - 1][c]));
    });
    expect(CO_TIME).toHaveLength(366);
    expect(coCredit(182.5)).toBe(0.5);
    for (let n = 0; n <= 182; n++) expect(CO_TIME[n] + CO_TIME[365 - n]).toBeCloseTo(100, 1);
  });
  it("works out amounts between rows, § 14-10-115(7)(a)(II)", () => {
    expect(coSchedule(75, 1)).toBe(16.5);
    expect(coSchedule(50000, 1)).toBe(coSchedule(40000, 1));
  });
});

describe("Worked examples published for the 2026 rules", () => {
  it("matches denverdivorce.com's calculator page", () => {
    expect(p(4000, 6000, 2, 100)).toMatchObject({ basic: 2001, payer: "b", support: 893.05 });
    expect(p(3000, 7000, 1, 182.5)).toMatchObject({ basic: 1350, payer: "b", support: 270 });
    expect(p(2500, 2200, 2).support).toBe(312.94);
  });
  it("matches the smoothing example on the same firm's blog", () => {
    const r = p(3000, 2200, 1);
    expect(r.basic).toBe(962);
    expect(r.owedFirst.b).toBeCloseTo(407, 0);
    expect(r.support).toBe(294.53);
  });
  it("matches longmont.law's example, about $493", () => {
    expect(Math.round(p(6000, 4000, 2, 100).support)).toBe(493);
  });
});

describe("Low income, § 14-10-115(7)(a)(III) to (V)", () => {
  it("uses the state minimum wage for the date", () => {
    expect(coWage("2026-06-01")).toBe(15.16);
    expect(coWage("2027-01-01")).toBe(15.71);
    expect(coReserve(15.16)).toBeCloseTo(1831.83, 2);
  });
  it("orders $10 at $650 or less, unless overnights bring it under", () => {
    expect(p(4000, 650, 3).support).toBe(10);
    expect(p(4000, 0, 1).support).toBe(10);
    const r = p(4000, 650, 1, 93);
    expect(r.owedFirst.b).toBeLessThan(10);
    expect(r.support).toBeLessThan(10);
  });
  it("reduces the basic amount up to the reserve", () => {
    expect([1, 2, 3, 4, 5, 6].map((n) => p(4000, 1500, n).support)).toEqual([
      50, 70, 90, 110, 130, 150,
    ]);
  });
  it("caps the total at 10% up to the reserve and 20% up to full-time minimum wage", () => {
    const low = p(0, 0, 1, 0, { a: { gross: 4000, childCare: 600 }, b: { gross: 1500 } });
    expect(low).toMatchObject({ capped: true, support: 150 });
    const mid = p(0, 0, 1, 0, { a: { gross: 4000, childCare: 900 }, b: { gross: 2300 } });
    expect(mid).toMatchObject({ capped: true, support: 460 });
  });
  it("never asks for less than the reduced amount just above the reserve", () => {
    expect(p(4000, 1840, 2).support).toBe(70);
  });
});

describe("Income, time and costs", () => {
  it("raises untaxed maintenance by 1.25 or 1.33, § 14-10-115(3), (5)", () => {
    const low = p(4000, 6000, 1, 0, { maintenance: 500 });
    expect(low.income).toEqual({ a: 4625, b: 5375 });
    const high = p(4000, 6100, 1, 0, { maintenance: 500 });
    expect(high.income).toEqual({ a: 4665, b: 5435 });
  });
  it("takes off 75% of the schedule amount for other children, § 14-10-115(6)", () => {
    const r = p(0, 0, 1, 0, { a: { gross: 4000 }, b: { gross: 5000, otherChildren: 1 } });
    expect(r.income.b).toBe(5000 - 0.75 * coSchedule(5000, 1));
  });
  it("splits costs by share and credits what is already paid", () => {
    const r = p(0, 0, 1, 0, { a: { gross: 5000 }, b: { gross: 5000, health: 200 } });
    expect(r.support).toBe(p(5000, 5000, 1).support - 100);
  });
  it("lets the other parent pay when the children are mostly with Parent B", () => {
    expect(p(5000, 5000, 2, 365).payer).toBe("a");
    expect(p(5000, 5000, 2, 365).support).toBe(p(5000, 5000, 2).support);
    expect(p(5000, 5000, 2, 182.5).support).toBe(0);
  });
  it("never charges more than with no overnights", () => {
    for (const [a, b] of [
      [4000, 650],
      [4000, 1700],
      [4000, 2300],
      [2000, 9000],
    ])
      for (let n = 1; n <= 182; n += 9) {
        const r = p(a, b, 2, n);
        if (r.payer === "b") expect(r.support).toBeLessThanOrEqual(p(a, b, 2).support);
      }
  });
});
