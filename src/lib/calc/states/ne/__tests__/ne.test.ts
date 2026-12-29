import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { calculateNe, neNetIncome, neStateTax, neTable } from "../calc";
import { NE_SCHEDULE } from "../scale";

// No calculator is open without an account (December 29, 2026). These follow the rules and their examples.
describe("Nebraska (Neb. Ct. R. §§ 4-201 to 4-222)", () => {
  it("holds Table 1 exactly", () => {
    const text = NE_SCHEDULE.map((r, i) => [500 + i * 50, ...r].join("x")).join("\n");
    expect(createHash("sha256").update(text).digest("hex").slice(0, 16)).toBe("3bc5775905175bef");
  });

  it("gives the rule's own table examples at $2,000", () => {
    expect([3, 2, 1].map((c) => neTable(2000, c))).toEqual([712, 575, 387]);
    const at = (children: number) =>
      calculateNe({ a: { net: 500 }, b: { net: 1500 }, children, daysA: 365 });
    expect([3, 2, 1].map((c) => at(c).before)).toEqual([534, 431.25, 290.25]);
  });

  it("holds at the last row over $20,000 and shows the court's option (§ 4-203(C))", () => {
    const r = calculateNe({ a: { net: 4500 }, b: { net: 25500 }, children: 1, daysA: 365 });
    expect([r.basic, r.support, r.higher]).toEqual([
      2282,
      Math.round(2282 * 0.85),
      Math.round((2282 + 1000) * 0.85),
    ]);
  });

  it("adds the children's premium and credits who pays (worksheet 1)", () => {
    const run = (who: "a" | "b") =>
      calculateNe({
        a: { net: 2000, insurance: who === "a" ? 200 : 0 },
        b: { net: 3000, insurance: who === "b" ? 200 : 0 },
        children: 2,
        daysA: 300,
      });
    const table = neTable(5000, 2);
    expect(run("a").support).toBe(Math.round((table + 200) * 0.6));
    expect(run("b").support).toBe(Math.round((table + 200) * 0.6 - 200));
  });

  it("keeps $1,330 for the paying parent, down to the minimum (§§ 4-209, 4-218)", () => {
    const at = (net: number) =>
      calculateNe({ a: { net: 1000 }, b: { net }, children: 3, daysA: 365 });
    expect(at(1600).support).toBe(270);
    expect(at(1400).support).toBe(140);
    expect(at(400).support).toBe(50);
    const alone = calculateNe({ a: { net: 0 }, b: { net: 1200 }, children: 1, daysA: 365 });
    expect(alone.support).toBe(120);
  });

  it("runs worksheet 3 over 142 days and offers it from 109 (§ 4-212)", () => {
    const at = (daysA: number) =>
      calculateNe({ a: { net: 2000 }, b: { net: 4000 }, children: 2, daysA });
    expect([at(222).joint, at(223).joint, at(223).maybe]).toEqual([true, false, true]);
    expect([at(256).maybe, at(257).maybe]).toEqual([true, false]);
    const r = at(200);
    const base = neTable(6000, 2) * 1.5;
    const want = base * (2 / 3) * (200 / 365) - base * (1 / 3) * (165 / 365);
    expect([r.payer, r.support]).toEqual(["b", Math.round(want)]);
    expect(at(240).ifJoint!.support).toBeLessThan(at(240).support);
  });

  it("divides child care after the credit (§ 4-214, worksheet 6)", () => {
    const at = (children: number, childCare: number, gross = 4000) =>
      calculateNe({
        a: { gross, net: 3000, childCare },
        b: { net: 3000 },
        children,
        daysA: 365,
      });
    expect(at(1, 400).cares.a.credit).toBe(62.5);
    expect(at(1, 200).cares.a.credit).toBe(50);
    expect(at(2, 800).cares.a.credit).toBe(100);
    expect(at(2, 800).care).toBe(350);
    expect(at(2, 800, 3100).cares.a.credit).toBe(0);
  });

  it("estimates 2027 taxes and the deductions (§ 4-205)", () => {
    expect(neStateTax(9100)).toBe(0);
    expect(neStateTax(9100 + 30000)).toBeCloseTo(
      4270 * 0.0246 + 21300 * 0.0351 + 4430 * 0.0399 - 181,
      6,
    );
    const r = neNetIncome({ net: 5000, retirement: 500, ownInsurance: 100, otherSupport: 300 });
    expect(r.net).toBe(5000 - 200 - 100 - 300);
    expect(neNetIncome({ net: 5000, requiredRetirement: 500 }).net).toBe(4500);
    expect(neNetIncome({ gross: 4000 }).net).toBeLessThan(3500);
  });
});
