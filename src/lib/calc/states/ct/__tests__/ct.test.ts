import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { calculateCt, ctShaded, ctStateTax, ctTable, type CtInputs } from "../calc";
import { CT_SCHEDULE } from "../scale";

const hash = (t: string) => createHash("sha256").update(t).digest("hex").slice(0, 16);
const at = (a: number, b: number, children = 1, more: Partial<CtInputs> = {}) =>
  calculateCt({ a: { net: a }, b: { net: b }, children, home: "a", ...more });

describe("Connecticut (Regs. § 46b-215a-2c)", () => {
  it("holds the August 1, 2026 schedule exactly as the booklet prints it", () => {
    const rows = CT_SCHEDULE.map((r, i) => [150 + i * 10, ...r].join("x"));
    expect(rows).toHaveLength(586);
    expect(hash(rows.join("\n"))).toBe("8f93947335717120");
  });

  it("splits the amount by whole-percent shares (lines 14 to 20)", () => {
    const r = at(600, 900, 2);
    expect([r.combined, r.basic, r.share.b, r.support]).toEqual([1500, 465, 60, 279]);
  });

  it("uses only the paying parent's income in the shaded area (§ 46b-215a-2c(c)(3)(A))", () => {
    expect([at(2000, 300).support, at(0, 300).support]).toEqual([30, 30]);
    expect([474, 475].map((n) => ctShaded(n, 1))).toEqual([true, false]);
    expect([550, 560].map((n) => ctShaded(n, 2))).toEqual([true, false]);
    expect([830, 840].map((n) => ctShaded(n, 6))).toEqual([true, false]);
    expect(at(1000, 140).support).toBe(0);
  });

  it("gives a range above $6,000 (§ 46b-215a-2c(a)(2))", () => {
    const r = at(3000, 5000, 1);
    expect(r.share.b).toBe(63);
    expect(r.support).toBe(Math.round(757 * 0.63));
    expect(r.most).toBe(Math.round(8000 * 0.1261 * 0.63));
    expect(at(3000, 3000).high).toBe(false);
  });

  it("has the higher earner pay when custody is shared (§ 46b-215a-2c(c)(7)(B))", () => {
    const r = at(1200, 800, 1, { home: "shared" });
    expect([r.payer, r.support]).toEqual(["a", Math.round(ctTable(2000, 1) * 0.6)]);
  });

  it("sets aside support for other children at home (§ 46b-215a-2c(d))", () => {
    const r = calculateCt({
      a: { net: 800 },
      b: { untaxed: 900, otherChildren: 1 },
      children: 1,
      home: "a",
    });
    expect(r.parents.b.reserved).toBe(ctTable(900, 2) / 2);
    expect(r.parents.b.net).toBe(742);
  });

  it("credits Social Security paid for the child (line 19)", () => {
    const r = calculateCt({
      a: { net: 800 },
      b: { untaxed: 700, childBenefit: 100 },
      children: 1,
      home: "a",
    });
    expect(r.support).toBe(at(800, 800).support - 100);
    expect(r.left).toEqual({ a: 800 + at(800, 800).support, b: 800 - at(800, 800).support });
  });

  it("sets the shares of medical bills and child care (lines 21 to 28)", () => {
    const r = at(600, 900, 2);
    expect(r.medical).toBe(Math.round(((900 - 279) / 1500) * 100));
    expect(r.care).toBe(r.medical);
    // Shaded after support, other parent not: 20%. Both shaded: no more than 50%.
    expect(at(900, 500).care).toBe(20);
    expect(at(100, 460).care).toBe(50);
  });

  it("estimates Connecticut tax from Form CT-1040ES, Tables A to E", () => {
    expect(ctStateTax(15000)).toBe(0);
    expect(ctStateTax(24000)).toBeCloseTo(180 * 0.65, 2);
    // $40,000: $5,000 exemption, $1,325, 10% credit.
    expect(ctStateTax(40000)).toBeCloseTo(1325 * 0.9, 2);
    expect(ctStateTax(100000)).toBeCloseTo(4750 + 225, 2);
    expect(ctStateTax(202000)).toBeCloseTo(10750 + 130 + 250 + 340, 2);
    expect(ctStateTax(600000)).toBeCloseTo(31250 + 6990 + 250 + 3400, 2);
  });
});
