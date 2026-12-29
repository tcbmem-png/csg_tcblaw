import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { calculateRi, riBasic, riCareCredit } from "../calc";
import { RI_SCHEDULE } from "../scale";

/** The parents in Exhibits 1 to 8 of Administrative Order 2023-02. */
const cp = { gross: 2580 };
const ncp = { gross: 2288 };
const base = { a: cp, b: ncp, home: "a" as const, children: 2 };

describe("Rhode Island, Family Court Administrative Order 2023-02", () => {
  it("has all 774 rows as read from the scanned order", () => {
    const text = RI_SCHEDULE.map((r, k) => [1350 + 50 * k, ...r].join("x")).join("\n");
    expect(RI_SCHEDULE).toHaveLength(774);
    expect(createHash("sha256").update(text).digest("hex").slice(0, 16)).toBe("91af6b0b0c48eb95");
  });
  it("Exhibit 1: the basic worksheet", () => {
    const r = calculateRi(base);
    expect(r).toMatchObject({ combined: 4868, monthly: 637.32, weekly: 148, payer: "b" });
    expect(r.share).toEqual({ a: 53, b: 47 });
    expect(r.basic.a).toBe(1356);
  });
  it("Exhibit 2: state medical coverage", () => {
    const r = calculateRi({ ...base, stateMedical: true });
    expect(r).toMatchObject({ cashMedical: 114.4, combined: 4753.6, monthly: 613.18 });
    expect([r.weekly, r.weeklyMedical, r.weeklyTotal]).toEqual([143, 27, 170]);
  });
  it("Exhibit 3: the parent with the children insures them", () => {
    const r = calculateRi({ ...base, a: { ...cp, health: 537.5 } });
    expect(r.medical.a).toBeCloseTo(423.1, 2);
    expect(r.adjusted).toEqual({ a: 2156.9, b: 2173.6 });
    expect(r).toMatchObject({ monthly: 613.5, weekly: 143, weeklyTotal: 170 });
  });
  it("Exhibit 4: the paying parent insures them", () => {
    const r = calculateRi({ ...base, b: { ...ncp, health: 537.5 } });
    expect(r).toMatchObject({ combined: 4330.5, monthly: 490.8, weekly: 114, cashMedical: 0 });
  });
  it("Exhibit 5: other children at home", () => {
    const r = calculateRi({
      ...base,
      a: { ...cp, otherChildren: 1 },
      b: { ...ncp, otherChildren: 2 },
    });
    expect(r.others).toEqual({ a: 253.5, b: 349 });
    expect(r.basic.a).toBe(1215);
    // The order prints 46% here, though 1,939 / 4,265.50 is 45.46%. Its own share gives $558.90, $130 a week.
    expect(r).toMatchObject({ combined: 4265.5, share: { a: 55, b: 45 }, monthly: 546.75 });
    expect([r.weekly, Math.round((1215 * 0.46) / 4.3)]).toEqual([127, 130]);
  });
  it("Exhibit 6: child care, with the credit rates it printed", () => {
    const r = calculateRi({ ...base, a: { ...cp, childCare: 774 }, oldCredit: true });
    expect(r.care.a).toBe(639);
    expect(r.careOff).toEqual({ a: 339, b: 300 });
    expect(r).toMatchObject({ combined: 4229, monthly: 865.74, weekly: 201 });
  });
  it("Exhibit 7: split homes", () => {
    const r = calculateRi({ ...base, home: "split", children: 3, withA: 2 });
    expect(r.forSplit).toEqual({ a: 1085, b: 543 });
    expect(r.share).toEqual({ a: 46, b: 54 });
    expect(r.owed).toEqual({ a: 286.12, b: 517.86 });
    expect(r).toMatchObject({ monthly: 231.74, payer: "b" });
  });
  it("Exhibit 8: shared homes", () => {
    const r = calculateRi({ ...base, home: "shared", children: 1 });
    expect(r.owed).toEqual({ a: 478.06, b: 423.94 });
    expect(r).toMatchObject({ monthly: 54.12, payer: "a" });
  });
  it("Exhibit 9: over $40,000 together", () => {
    const p = { a: { gross: 310000 / 12 }, b: { gross: 185000 / 12 }, children: 1 };
    expect(riBasic(41250, 1)).toBe(3379);
    expect(Math.round(calculateRi({ ...p, home: "b" }).monthly)).toBe(2116);
    expect(Math.round(calculateRi({ ...p, home: "a" }).monthly)).toBe(1263);
  });
  it("rounds up to the next $50, and uses the first row below the table", () => {
    expect(riBasic(4851, 2)).toBe(1356);
    expect(riBasic(4850, 2)).toBe(1345);
    expect(riBasic(900, 3)).toBe(50);
  });
  it("uses the 2026 federal credit: 50%, 35% from $43,001, 20% above $103,000", () => {
    expect(riCareCredit(15000, 9000, 2)).toBe(3000);
    expect(riCareCredit(30960, 9288, 2)).toBe(2520);
    expect(riCareCredit(60000, 9000, 1)).toBe(1050);
    expect(riCareCredit(200000, 9000, 1)).toBe(600);
  });
  it("does not charge the paying parent for child care they pay themselves", () => {
    const r = calculateRi({ ...base, b: { ...ncp, childCare: 400 } });
    expect(r.care.b).toBe(400);
    expect(r.monthly).toBeCloseTo((r.basic.a * r.share.b) / 100 - 4 * r.share.a, 2);
  });
});
