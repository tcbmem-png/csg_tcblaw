import { describe, expect, it } from "vitest";
import fixtures from "../fixtures.json";
import { calculateMd, mdBasic, type MdInputs } from "../calc";
import { MD_SCHEDULE } from "../scale";

/** Letters: c support, l alimony paid, w alimony in this case, o other children, d child care,
 * h insurance, e extra; na is Parent A's nights. r: adjusted incomes, basic amount, then
 * Worksheet A's line 3 and line 8, or Worksheet B's lines 12 and 16. */
interface Fixture extends Partial<
  Record<`${"c" | "l" | "w" | "o" | "d" | "h" | "e"}${"a" | "b"}`, number>
> {
  n: number;
  a: number;
  b: number;
  na?: number;
  r: (number | null)[];
}

function inputs(f: Fixture): MdInputs {
  const parent = (w: "a" | "b") => ({
    income: f[w],
    support: f[`c${w}`],
    alimonyPaid: f[`l${w}`],
    alimonyHere: f[`w${w}`],
    otherChildren: f[`o${w}`],
    childCare: f[`d${w}`],
    insurance: f[`h${w}`],
    extra: f[`e${w}`],
  });
  return {
    a: parent("a"),
    b: parent("b"),
    children: f.n,
    custody:
      f.na === undefined ? { kind: "primary", with: "a" } : { kind: "shared", nightsWithA: f.na },
  };
}

describe("Maryland, against the state's calculator, December 29, 2026", () => {
  it.each((fixtures as Fixture[]).map((f, i) => [i, f] as const))("family %i", (_, f) => {
    const i = inputs(f);
    // The state's lookup finds no row for one parent's income below the first one, so it gives
    // that parent nothing for other children. The statute's first row runs from $0.
    for (const p of [i.a, i.b]) if (p.income! < 1150) p.otherChildren = 0;
    const r = calculateMd(i);
    expect([r.a.adjusted, r.b.adjusted]).toEqual(f.r.slice(0, 2));
    // Nor does it give a figure for combined income this low; the statute does.
    if (f.r[2] === null) return expect(r.basic).toBe(55);
    if (f.na === undefined) {
      expect(r.basic).toBe(f.r[2]);
      expect([r.a.percent, r.a.line8, r.b.line8]).toEqual(f.r.slice(3));
      return;
    }
    const [aNet, bNet, aFinal, bFinal] = f.r.slice(3) as number[];
    const before = r.combined + r.a.otherChildren + r.b.otherChildren;
    if (r.a.otherChildren + r.b.otherChildren > 0) {
      // Its Worksheet B reads the schedule before taking other children off, where line 4 of the
      // court's form uses line 2, after. Everything else is in proportion.
      expect(mdBasic(before, f.n)).toBe(f.r[2]);
      expect(Math.abs((r.net!.amount * f.r[2]) / r.basic - (aNet + bNet))).toBeLessThan(0.05);
      return;
    }
    expect(r.basic).toBe(f.r[2]);
    expect(r.net?.amount).toBeCloseTo(aNet + bNet, 6);
    // It leaves the cap in § 12-204(m)(5) to the reader.
    const cut = r.net!.amount - r.net!.capped;
    const signed = (r.payer === "a" ? 1 : -1) * r.award + (r.net!.from === "a" ? cut : -cut);
    // Costs are rounded one kind at a time there, and together here.
    expect(Math.abs(signed - (aFinal - bFinal))).toBeLessThan(0.025);
  });
});

const run = (i: Partial<MdInputs>) =>
  calculateMd({ a: {}, b: {}, children: 1, custody: { kind: "primary", with: "a" }, ...i });

describe("Maryland rules", () => {
  it("holds the schedule (§ 12-204(e))", () => {
    expect(MD_SCHEDULE).toHaveLength(577);
    expect(MD_SCHEDULE.every((r) => r.length === 6)).toBe(true);
    expect(mdBasic(400, 1)).toBe(50);
    expect(mdBasic(1200, 6)).toBe(60);
    expect(mdBasic(1200.01, 1)).toBe(74);
    expect(mdBasic(26400, 2)).toBe(4217);
    expect(mdBasic(90000, 9)).toBe(7020);
  });
  it("caps shared custody at the amount without it (§ 12-204(m)(5))", () => {
    const parents = { a: { income: 7000 }, b: { income: 400 }, children: 2 };
    const shared = run({ ...parents, custody: { kind: "shared", nightsWithA: 92 } });
    const primary = run({ ...parents, custody: { kind: "primary", with: "b" } });
    expect(shared.net!.amount).toBeGreaterThan(shared.net!.capped);
    expect(shared.award).toBe(primary.award);
  });
  it("needs 92 nights with each parent for shared custody (§ 12-201(o))", () => {
    const at = (nightsWithA: number) =>
      run({ a: { income: 5000 }, custody: { kind: "shared", nightsWithA } });
    expect(at(91)).toMatchObject({ sharedAllowed: false, award: 0 });
    expect(at(92).sharedAllowed).toBe(true);
  });
  it("owes nothing with equal nights and equal incomes", () => {
    const p = { income: 4000 };
    const r = run({ a: p, b: p, custody: { kind: "shared", nightsWithA: 182.5 } });
    expect(r).toMatchObject({ payer: null, award: 0 });
  });
  it("marks the rows the self-support reserve lowered (§ 12-204(e))", () => {
    expect(run({ b: { income: 1600 } }).atReserve).toBe(true);
    expect(run({ b: { income: 1650 } }).atReserve).toBe(false);
  });
  it("asks nothing of empty input", () => {
    expect(run({})).toMatchObject({ payer: null, award: 0 });
  });
});
