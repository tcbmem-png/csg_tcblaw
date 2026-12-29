import { describe, expect, it } from "vitest";
import fixtures from "../fixtures.json";
import { calculateMn, MN_TABLE, mnGuideline, type MnInputs, type MnSituation } from "../calc";

interface Case {
  k: number;
  a: number;
  b: number;
  n: number;
  cc?: number;
  ck?: number;
  cp?: string;
  ins?: number;
  ip?: string;
  pub?: number;
  ma?: number;
  osa?: number;
  oca?: number;
  ocb?: number;
  bena?: number;
  sa?: string;
}
const who = (s?: string) => (s === "a" ? "a" : "b");
const inputs = (c: Case): MnInputs => ({
  children: c.k,
  nightsWithA: c.n,
  a: {
    gross: c.a,
    maintenance: c.ma,
    otherSupport: c.osa,
    otherChildren: c.oca,
    benefits: c.bena,
    situation: (c.sa === "g"
      ? "assistance"
      : c.sa === "j"
        ? "incarcerated"
        : "none") as MnSituation,
  },
  b: { gross: c.b, otherChildren: c.ocb },
  childCare: c.cc,
  childrenInCare: c.ck,
  childCarePaidBy: who(c.cp),
  insurance: c.ins,
  insurancePaidBy: who(c.ip),
  publicCoverage: !!c.pub,
});

/**
 * A parent who owes only child care or medical, with nothing left after the reserve.
 * The state's calculator charges it in full; § 518A.42, subd. 1(a) and (c) do not.
 */
const RESERVE_DIFFERS = [9, 10, 13, 15, 39];

describe("Minnesota, against the state's calculator, version 5.3, December 29, 2026", () => {
  it.each(fixtures.map((f, i) => [i, f] as const))("family %i", (i, f) => {
    const r = calculateMn(inputs(f.in));
    expect([r.a.pics, r.b.pics]).toEqual(f.pics);
    expect([r.shareA, r.shareB]).toEqual(f.shares);
    expect(r.basic).toBe(f.basic);
    const { owedByA: a, owedByB: b } = r;
    expect([a.guideline - a.benefits, b.guideline - b.benefits]).toEqual(f.before);
    if (!RESERVE_DIFFERS.includes(i)) expect([a.total, b.total]).toEqual(f.total);
    else {
      const [low, full] = a.available === 0 ? [a, f.total[0]] : [b, f.total[1]];
      expect(low.available).toBe(0);
      expect(low.basic).toBe(0);
      expect(low.total).toBe(0);
      expect(full).toBeGreaterThan(0);
    }
  });
});

describe("Minn. Stat. ch. 518A", () => {
  const run = (a: number, b: number, more: Partial<MnInputs> = {}) =>
    calculateMn({ a: { gross: a }, b: { gross: b }, children: 2, nightsWithA: 0, ...more });

  it("reads the guideline table, § 518A.35, subd. 2", () => {
    expect(MN_TABLE).toHaveLength(188);
    expect(MN_TABLE.every((row) => row.length === 6)).toBe(true);
    expect(mnGuideline(1399, 1)).toBe(50);
    expect(mnGuideline(1400, 1)).toBe(60);
    expect(mnGuideline(5999.99, 3)).toBe(1550);
    expect(mnGuideline(19999, 6)).toBe(3481);
    expect(mnGuideline(45000, 2)).toBe(2575);
  });

  it("cubes the overnights, § 518A.36, subd. 2", () => {
    // 104 and 261 nights; shares $975 and $573 of $1,548.
    const r = run(5000, 3000, { nightsWithA: 104 });
    expect(r.basic).toBe(Math.round((261 ** 3 * 975 - 104 ** 3 * 573) / (104 ** 3 + 261 ** 3)));
    expect(r).toMatchObject({ payer: "a", support: 883 });
    expect(run(5000, 3000, { nightsWithA: 250 })).toMatchObject({ payer: "b", support: 436 });
  });

  it("pays nothing with equal time and equal income, § 518A.36, subd. 3", () => {
    expect(run(4000, 4000, { nightsWithA: 182.5 })).toMatchObject({ payer: null, support: 0 });
    expect(run(400, 400, { nightsWithA: 182.5 }).support).toBe(0);
    expect(run(5000, 3000, { nightsWithA: 182.5 }).support).toBe(201);
    expect(run(4000, 3000, { nightsWithA: 182.5, publicCoverage: true }).support).toBe(102);
  });

  it("orders the minimum when $60 or less is left for two, § 518A.42, subd. 1(d)", () => {
    expect(run(1650, 2000)).toMatchObject({ support: 60 });
    expect(run(0, 2000)).toMatchObject({ payer: "a", support: 60 });
    expect(run(1700, 2000).support).toBe(104);
  });

  it("skips the minimum for jail, assistance and parenting time, § 518A.42, subd. 3", () => {
    const at = (situation: MnSituation) => run(0, 2000, { a: { gross: 1650, situation } }).support;
    expect(at("incarcerated")).toBe(54);
    expect(at("assistance")).toBe(54);
    expect(run(1500, 2000, { nightsWithA: 170 }).support).toBe(22);
  });

  it("cuts medical, then child care, then basic support, § 518A.42, subd. 1(c)", () => {
    const r = run(2000, 2000, { childCare: 800, childrenInCare: 2, insurance: 200 });
    expect(r.owedByA).toMatchObject({ guideline: 773, medical: 0, childCare: 0, basic: 404 });
  });

  it("takes the child's benefits off, § 518A.31", () => {
    const r = run(0, 2777, { a: { gross: 4333, benefits: 600 } });
    expect(r.owedByA).toMatchObject({ guideline: 974, benefits: 600, total: 374 });
  });

  it("uses the premium scale for public coverage, § 518A.41, subd. 5(g)", () => {
    const at = (gross: number, children: number) =>
      run(gross, 2000, { children, publicCoverage: true }).owedByA.medical;
    expect([at(2659, 2), at(2660, 2), at(4000, 2), at(4500, 2)]).toEqual([0, 28, 122, 160]);
    expect([at(2700, 1), at(3500, 1), at(7000, 1)]).toEqual([37, 71, 80]);
    expect([at(2700, 4), at(3900, 4), at(7000, 4)]).toEqual([24, 45, 240]);
  });

  it("limits child care to the copayment, § 518A.40, subd. 2", () => {
    const care = { childCare: 1200, childrenInCare: 2 };
    expect(run(3000, 2000, care).owedByA.childCare).toBe(540);
    expect(run(3000, 2000, { ...care, copayment: 79 }).owedByA.childCare).toBe(79);
  });
});
