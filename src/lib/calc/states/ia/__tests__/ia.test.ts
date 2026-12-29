import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  calculateIa,
  IA_FEDERAL,
  IA_ROWS,
  iaArea,
  iaBasic,
  iaCredit,
  iaMedicalPercent,
  iaTaxes,
  type IaInputs,
} from "../calc";

const sole = (i: Partial<IaInputs>) => {
  const r = calculateIa({ a: {}, b: {}, children: 1, care: "a", ...i });
  if (r.kind !== "sole") throw new Error("joint");
  return r;
};
const joint = (i: Partial<IaInputs>) => {
  const r = calculateIa({ a: {}, b: {}, children: 1, ...i, care: "joint" });
  if (r.kind !== "joint") throw new Error("sole");
  return r;
};

describe("Iowa Ct. R. 9.26, the schedule", () => {
  const tops = [
    ...Array.from({ length: 8 }, (_, i) => (i + 1) * 100),
    ...Array.from({ length: 584 }, (_, i) => 850 + i * 50),
  ];
  it("holds every row of the published table", () => {
    const text = tops.map((n) => [1, 2, 3, 4, 5].map((c) => iaBasic(n, c)).join(" ")).join("\n");
    expect(IA_ROWS).toBe(592);
    // Worked out on the page that prints rule 9.26.
    expect(createHash("sha256").update(text).digest("hex").slice(0, 16)).toBe("eac1a519751f8d9a");
  });
  it("uses the row an income falls in", () => {
    expect(iaBasic(0, 1)).toBe(50);
    expect(iaBasic(800, 1)).toBe(91);
    expect(iaBasic(801, 1)).toBe(97);
    expect(iaBasic(5050, 3)).toBe(1976);
    expect(iaBasic(5051, 3)).toBe(1984);
    expect(iaBasic(9951, 5)).toBe(3553);
    expect(iaBasic(30000, 6)).toBe(7300);
    expect(iaBasic(45000, 1)).toBe(3509);
  });
  it("draws the low-income areas by number of children", () => {
    expect(iaArea(1250, 1)).toBe("A");
    expect(iaArea(1800, 1)).toBe("B");
    expect(iaArea(1801, 1)).toBe("C");
    expect(iaArea(2200, 2)).toBe("B");
    expect(iaArea(2551, 4)).toBe("C");
    expect(iaArea(2650, 6)).toBe("B");
  });
  it("reads the medical support table (rule 9.12(4))", () => {
    expect(iaMedicalPercent(1250, 1)).toBe(0);
    expect(iaMedicalPercent(1251, 1)).toBe(2);
    expect(iaMedicalPercent(1401, 1)).toBe(2.5);
    expect(iaMedicalPercent(2150, 2)).toBe(4.5);
    expect(iaMedicalPercent(2350, 5)).toBe(3.5);
    expect(iaMedicalPercent(2650, 5)).toBe(4);
    expect(iaMedicalPercent(2651, 5)).toBe(5);
  });
});

describe("Iowa Ct. R. 9.6, taxes", () => {
  it("reaches the base amounts the IRS prints for each bracket (Rev. Proc. 2026-35)", () => {
    const base = (t: (typeof IA_FEDERAL)["hoh"], upTo: number) =>
      t.brackets.reduce(
        (sum, [from, rate], i) =>
          from >= upTo
            ? sum
            : sum + (Math.min(upTo, t.brackets[i + 1]?.[0] ?? Infinity) - from) * rate,
        0,
      );
    expect(base(IA_FEDERAL.hoh, 69650)).toBeCloseTo(7993, 2);
    expect(base(IA_FEDERAL.hoh, 208300)).toBeCloseTo(40480, 2);
    expect(base(IA_FEDERAL.hoh, 661350)).toBeCloseTo(197360, 2);
    expect(base(IA_FEDERAL.separate, 396825)).toBeCloseTo(106645.25, 2);
  });
  it("figures a single parent and a head of household", () => {
    // $60,000 less $16,600 is $43,400. Federal: 1,280 + 12% of 30,600 = 4,952. Iowa: 1,649.20 - 40.
    expect(iaTaxes({ gross: 5000 }, false, 0)).toEqual({
      federal: 412.67,
      state: 134.1,
      payroll: 382.5,
    });
    // $36,000 less $24,925 is $11,075. Federal: 1,107.50. Iowa: 420.85 - 160 for two people more.
    expect(iaTaxes({ gross: 3000 }, true, 2)).toEqual({
      federal: 92.29,
      state: 21.74,
      payroll: 229.5,
    });
  });
});

describe("Iowa Ct. R. 9.14, the worksheets", () => {
  const a = { gross: 3000, taxes: 500 };
  const b = { gross: 5000, taxes: 1000 };
  it("splits the schedule by share (rule 9.14(2))", () => {
    // Rule 9.26 prints 1,878 for two children at $6,451 to $6,500. Parent B: 4,000 / 6,500.
    const r = sole({ a, b, children: 2 });
    expect([r.together, r.area, r.shareOf, r.total]).toEqual([1878, "C", 1155.69, 1156]);
  });
  it("adds or takes off health insurance by share", () => {
    expect(sole({ a: { ...a, insurance: 130 }, b, children: 2 }).guideline).toBe(1235.69);
    expect(sole({ a, b: { ...b, insurance: 130 }, children: 2 }).guideline).toBe(1105.69);
  });
  it("uses only the paying parent's income in Area A, and the smaller amount in Area B", () => {
    const low = sole({ a, b: { gross: 1000, taxes: 0 }, children: 1 });
    expect([low.area, low.shareOf, low.total]).toEqual(["A", null, 114]);
    const mid = sole({ a: { gross: 4000, taxes: 0 }, b: { gross: 1500, taxes: 0 } });
    // 249 alone. $5,500 together is 1,141, and 1,500 / 5,500 of it is more.
    expect([mid.area, mid.alone, mid.total]).toEqual(["B", 249, 249]);
    expect(mid.shareOf).toBeGreaterThan(249);
  });
  it("skips insurance in Area A", () => {
    const r = sole({ a: { ...a, insurance: 200 }, b: { gross: 1000, taxes: 0 } });
    expect(r.total).toBe(114);
  });
  it("gives the credit for court-ordered overnights, down to a floor (rule 9.9)", () => {
    expect([127, 128, 147, 148, 166, 167].map(iaCredit)).toEqual([0, 0.15, 0.15, 0.2, 0.2, 0.25]);
    expect(sole({ a, b, children: 2, nights: 150 }).guideline).toBe(924.55);
    expect(sole({ b: { gross: 100, taxes: 0 }, children: 2, nights: 170 }).total).toBe(75);
  });
  it("takes cash medical support off income before the lookup (rule 9.12(3))", () => {
    const r = sole({ a, b, children: 2, cashMedical: true });
    expect([r.percent, r.cash, r.netAway, r.combined]).toEqual([5, 250, 3750, 6250]);
    expect(r.together).toBe(iaBasic(6250, 2));
  });
  it("adds child care, up to half of pay after taxes (rule 9.11A)", () => {
    // 600 a month is 7,200. Gross of 3,000 is under 4,550, so no credit.
    const r = sole({ a, b, children: 2, childCare: 600 });
    // 2,844.31 / (2,500 + 2,844.31) of 600, and half of 4,000 less 1,155.69.
    expect(r.care).toMatchObject({ taxCredit: 0, monthly: 600, byShare: 319.33, room: 844.31 });
    expect(r.total).toBe(1475);
    const capped = sole({ a, b, children: 2, childCare: 2000 });
    expect([capped.care?.added, capped.total]).toEqual([844.31, 2000]);
    const rich = sole({ a: { gross: 6000, taxes: 1000 }, b, children: 2, childCare: 600 });
    expect(rich.care).toMatchObject({ taxCredit: 1500, monthly: 475 });
    expect(sole({ a, b: { gross: 1700, taxes: 0 }, childCare: 600 }).care).toBeNull();
  });
  it("offsets the two amounts with equal time (rule 9.14(3))", () => {
    const r = joint({ a, b, children: 2 });
    // 1,878 x 1.5 x 0.5, split 2,500 and 4,000 out of 6,500.
    expect([r.a.support, r.b.support, r.payer, r.total]).toEqual([541.73, 866.77, "b", 325]);
    const insured = joint({ a: { ...a, insurance: 130 }, b, children: 2 });
    expect([insured.b.insurance, insured.total]).toEqual([80, 405]);
    expect(joint({ a: { gross: 1000, taxes: 0, insurance: 130 }, b }).b.insurance).toBe(0);
  });
  it("takes off a set amount for other children (rule 9.8)", () => {
    expect(sole({ a, b: { ...b, otherChildren: 2 } }).parents.b.others).toBe(600);
    expect(sole({ a, b: { gross: 20000, otherChildren: 1 } }).parents.b.others).toBe(800);
  });
  it("is zero when the only income is SSI, and the least above $30,000", () => {
    expect(sole({ a, b, ssiOnly: true }).total).toBe(0);
    const r = sole({ a: { gross: 20000, taxes: 0 }, b: { gross: 20000, taxes: 0 } });
    expect([r.overTop, r.total]).toEqual([true, 1755]);
  });
});
