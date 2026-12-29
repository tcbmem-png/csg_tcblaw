import { describe, expect, it } from "vitest";
import { akIncome, akPercent, calculateAk, type AkInputs, type AkParentInput } from "../calc";

const p = (gross: number, o: Partial<AkParentInput> = {}): AkParentInput => ({
  gross,
  taxesAndDues: 0,
  retirementMandatory: 0,
  retirementVoluntary: 0,
  priorSupport: 0,
  childCare: 0,
  ownHealthInsurance: 0,
  lifeInsurance: 0,
  childrenHealthInsurance: 0,
  ...o,
});
const run = (o: Partial<AkInputs>) =>
  calculateAk({ a: p(0), b: p(0), withA: 0, withB: 0, shared: 0, ...o });

describe("Alaska, Civil Rule 90.3", () => {
  it("uses the percentages in (a)(2)", () => {
    expect([1, 2, 3, 4, 5, 6].map(akPercent)).toEqual([20, 27, 33, 36, 39, 42]);
    expect(run({ b: p(60000), withA: 2 }).supportFromA).toBe(-16200);
  });

  it("stops at $138,000 and never goes under $600", () => {
    expect(run({ b: p(200000), withA: 1 }).supportFromA).toBe(-27600);
    expect(run({ b: p(9000), withA: 1 }).supportFromA).toBe(-600);
  });

  it("limits retirement, own health insurance and life insurance", () => {
    // 100,000 x 7.5% = 7,500, of which 5,000 is required, leaving 2,500.
    const r = akIncome(
      p(100000, {
        retirementMandatory: 5000,
        retirementVoluntary: 6000,
        ownHealthInsurance: 12000,
        lifeInsurance: 2000,
      }),
    );
    expect(r.deductions).toBe(5000 + 2500 + 10000 + 1200);
    // Required contributions are never cut.
    expect(akIncome(p(100000, { retirementMandatory: 9000 })).deductions).toBe(9000);
  });

  it("takes the lesser figure at $30,000 or less, (a)(5)", () => {
    expect(akIncome(p(30000, { taxesAndDues: 3000 })).adjusted).toBe(22500);
    expect(akIncome(p(30000, { taxesAndDues: 9000 })).adjusted).toBe(21000);
    expect(akIncome(p(30001, { taxesAndDues: 3000 })).adjusted).toBe(27001);
  });

  it("matches the commentary's hybrid example", () => {
    // Father 50,000, mother 40,000, four children: two primarily with the mother,
    // two shared 70/30. He owes 9,000 plus 6,210.
    const r = run({ a: p(50000), b: p(40000), withB: 2, shared: 2, sharedPercentA: 30 });
    expect(r.custody).toBe("hybrid");
    expect(r.primaryA).toBe(9000);
    expect(r.shared?.owedByA).toBe(6210);
    expect(r.supportFromA).toBe(15210);
  });

  it("works out shared custody, (b)(1)", () => {
    // 60,000 and 40,000, one child, half each: (6,000 - 4,000) x 1.5.
    expect(run({ a: p(60000), b: p(40000), shared: 1, sharedPercentA: 50 }).supportFromA).toBe(
      3000,
    );
    // 30% with the payer, other parent earns nothing: (14,000 x .7 - 600 x .3) x 1.5
    // = 14,430, held to the primary-custody amount.
    const r = run({ a: p(70000), shared: 1, sharedPercentA: 30 });
    expect([r.supportFromA, r.shared?.limited]).toEqual([14000, true]);
  });

  it("offsets divided custody by each group's own percentage, DR-307", () => {
    // A owes 20% for one, B owes 27% for two.
    expect(run({ a: p(50000), b: p(40000), withA: 2, withB: 1 }).supportFromA).toBe(-800);
  });

  it("splits the children's insurance in half, (d)(1)(B)", () => {
    const base = { withA: 1, a: p(0), b: p(60000) };
    expect(run({ ...base, b: p(60000, { childrenHealthInsurance: 2400 }) }).netFromA).toBe(-10800);
    expect(run({ ...base, a: p(0, { childrenHealthInsurance: 2400 }) }).netFromA).toBe(-13200);
  });
});
