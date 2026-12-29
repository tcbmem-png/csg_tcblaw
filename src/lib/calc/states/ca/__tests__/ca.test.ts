import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  CA_MULTIPLIERS,
  calculateCa,
  caKFraction,
  caLowIncomeThreshold,
  type CaInputs,
} from "../calc";
import { caTaxes } from "../taxes";

const fixtures = JSON.parse(
  readFileSync(new URL("../fixtures.json", import.meta.url), "utf8"),
) as Array<{
  inputs: CaInputs;
  expected: { basic: number; addOns: number; netA: number; netB: number };
}>;

describe("California against the state's Guideline Calculator, December 29, 2026", () => {
  for (const { inputs, expected } of fixtures) {
    it(JSON.stringify([inputs.a, inputs.b, inputs.timeA, inputs.numChildren]), () => {
      const r = calculateCa(inputs);
      expect(Math.abs(r.a.net - expected.netA)).toBeLessThanOrEqual(1);
      expect(Math.abs(r.b.net - expected.netB)).toBeLessThanOrEqual(1);
      // The state shows whole dollars, and rounds each shared-cost percent first.
      const basic = r.payer === "b" ? -r.basic : r.basic;
      expect(Math.abs(basic - expected.basic)).toBeLessThan(0.6);
      expect(Math.abs(r.addOnsFromA - expected.addOns)).toBeLessThan(1);
    });
  }
});

describe("California, Fam. Code § 4055", () => {
  const net = (n: number) => ({ filing: "single" as const, dependents: 0, netOverride: n });
  const base = { numChildren: 1, on: "2026-06-01" };

  it("uses the K table, (b)(3)", () => {
    expect(caKFraction(2900)).toBeCloseTo(0.2, 6);
    expect(caKFraction(4000)).toBeCloseTo(0.2259, 4);
    expect(caKFraction(8000)).toBe(0.25);
    expect(caKFraction(12000)).toBeCloseTo(0.224917, 6);
    expect(caKFraction(20000)).toBeCloseTo(0.18, 6);
  });

  it("multiplies for more children, (b)(4)", () => {
    const one = calculateCa({ ...base, a: net(6000), b: net(3000), timeA: 20 });
    // .25 x 1.2 x (6000 - .2 x 9000) = 1260.
    expect(one.guideline).toBeCloseTo(1260, 6);
    CA_MULTIPLIERS.forEach((m, i) =>
      expect(
        calculateCa({ ...base, numChildren: i + 1, a: net(6000), b: net(3000), timeA: 20 })
          .guideline,
      ).toBeCloseTo(1260 * m, 6),
    );
  });

  it("gives the same answer whichever parent is called A", () => {
    const x = calculateCa({ ...base, a: net(6000), b: net(3500), timeA: 65 });
    const y = calculateCa({ ...base, a: net(3500), b: net(6000), timeA: 35 });
    expect(x.netFromA).toBeCloseTo(-y.netFromA, 9);
  });

  it("takes the full low-income adjustment unless told not to, (b)(7)", () => {
    expect(caLowIncomeThreshold("2026-12-31")).toBeCloseTo(2929.33, 2);
    expect(caLowIncomeThreshold("2027-01-01")).toBeCloseTo(3016, 6);
    const i = { ...base, a: net(1758), b: net(2352), timeA: 20 };
    expect(calculateCa(i).basic).toBeCloseTo(154.07, 0);
    expect(calculateCa({ ...i, lowIncome: false }).basic).toBeCloseTo(256.7, 0);
  });

  it("splits shared costs by net income after support, § 4061", () => {
    const r = calculateCa({
      ...base,
      a: net(6000),
      b: { ...net(3000), childCare: 700, healthCosts: 74 },
      timeA: 20,
    });
    // 4740 / 7740 of 774.
    expect(r.addOnsFromA).toBeCloseTo(474, 6);
    expect(r.netFromA).toBeCloseTo(1734, 6);
  });

  it("owes nothing on no income", () => {
    expect(calculateCa({ ...base, a: net(0), b: net(0), timeA: 50 }).netFromA).toBe(0);
  });

  it("drops the California credit past its limit", () => {
    const t = (wages: number) =>
      caTaxes({
        filing: "hoh",
        dependents: 1,
        wages,
        selfEmployment: 0,
        otherTaxable: 0,
        childCare: 0,
        preTax: 0,
        retirement: 0,
      }).state;
    expect(t(32000)).toBeLessThan(0);
    expect(t(33000)).toBe(0);
  });
});
