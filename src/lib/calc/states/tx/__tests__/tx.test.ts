import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { calculateTx, txPercentage, type TxInputs, type TxOutputs } from "../calc";

const fixtures = JSON.parse(
  readFileSync(new URL("../fixtures.json", import.meta.url), "utf8"),
) as Array<{ inputs: TxInputs; expected: Partial<TxOutputs> }>;

describe("Texas against the Attorney General's calculator, December 29, 2026", () => {
  for (const { inputs, expected } of fixtures) {
    it(JSON.stringify(inputs), () => {
      const r = calculateTx(inputs);
      // The state is a cent low on Social Security above the wage base, and rounds
      // half cents of tax down, so net can differ by two cents there.
      for (const k of ["socialSecurity", "medicare", "federalIncomeTax", "netResources"] as const) {
        expect(Math.abs(r[k] - expected[k]!), k).toBeLessThan(0.0251);
      }
      expect(r.percentage).toBe(expected.percentage);
      expect(r.guideline).toBe(expected.guideline);
    });
  }
});

// § 154.129(a) and (b), rows = other children 0 to 7, columns = children 1 to 7.
const STANDARD = [
  [20, 25, 30, 35, 40, 40, 40],
  [17.5, 22.5, 27.38, 32.2, 37.33, 37.71, 38],
  [16, 20.63, 25.2, 30.33, 35.43, 36, 36.44],
  [14.75, 19, 24, 29, 34, 34.67, 35.2],
  [13.6, 18.33, 23.14, 28, 32.89, 33.6, 34.18],
  [13.33, 17.86, 22.5, 27.22, 32, 32.73, 33.33],
  [13.14, 17.5, 22, 26.6, 31.27, 32, 32.62],
  [13, 17.22, 21.6, 26.09, 30.67, 31.38, 32],
];
const LOW = [
  [15, 20, 25, 30, 35, 35, 35],
  [13.5, 18.33, 23.13, 27.9, 32.96, 33.25, 33.47],
  [12.5, 17, 21.5, 26.5, 31.5, 31.94, 32.28],
  [11.63, 15.8, 20.63, 25.5, 30.41, 30.92, 31.33],
  [10.8, 15.33, 20, 24.75, 29.56, 30.1, 30.55],
  [10.63, 15, 19.53, 24.17, 28.88, 29.43, 29.9],
  [10.5, 14.75, 19.17, 23.7, 28.32, 28.88, 29.35],
  [10.41, 14.56, 18.88, 23.32, 27.85, 28.4, 28.88],
];

describe("Tex. Fam. Code § 154.129 tables", () => {
  it.each([
    [false, STANDARD],
    [true, LOW],
  ] as const)("low income %s: every cell", (low, table) => {
    table.forEach((row, others) =>
      row.forEach((pct, c) =>
        expect(txPercentage(low, c + 1, others), `${c + 1}/${others}`).toBe(pct),
      ),
    );
  });
});

describe("Texas insurance and benefits", () => {
  const base: TxInputs = { income: 5000, selfEmployed: false, numChildren: 2 };
  it("adds the obligee's premium on top, limited to 9 and 1.5 percent of gross", () => {
    const r = calculateTx({
      ...base,
      insuranceBy: "obligee",
      healthInsurance: 600,
      dentalInsurance: 40,
    });
    expect([r.health, r.dental, r.insuranceLimited]).toEqual([450, 40, true]);
    // 4,204.83 - 490 = 3,714.83 x 25% = 928.71, plus 490.
    expect(r.guideline).toBe(928.71);
    expect(r.total).toBe(1418.71);
  });
  it("subtracts benefits the child draws on the obligor's record, never below zero", () => {
    expect(calculateTx({ ...base, childBenefits: 500 }).total).toBe(551.21);
    expect(calculateTx({ ...base, childBenefits: 5000 }).total).toBe(0);
  });
});
