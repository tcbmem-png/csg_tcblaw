import { describe, expect, it } from "vitest";
import { calculateMi, MI_COVERAGE_FLOOR, miTable, type MiStatus } from "../calc";
import rows from "./fixtures.json";

/**
 * 44 made-up families entered in the state's MiChildSupport Calculator (pcal.state.mi.us) on December 29, 2026.
 * Row in: children, overnights with A, then gross, exemptions, status and children claimed for each parent, other
 * children, premium and child care for each. Row out, copied from its results page: payer and total, federal tax, state tax,
 * payroll tax, net income, share, base support, base after time, child care credit, child care, premium, ordinary medical.
 */
const STATUS: Record<string, MiStatus> = { S: "single", H: "hoh", M: "joint", P: "separate" };
type Row = [(number | string)[], string[]];
const run = (f: Row[0], asState: boolean) => {
  const n = (k: number) => Number(f[k]);
  return calculateMi({
    children: n(0),
    nightsA: n(1),
    asState,
    a: {
      gross: n(2),
      status: STATUS[f[4]],
      claimed: n(5),
      otherChildren: n(10),
      insurance: n(12),
      childCare: n(14),
    },
    b: {
      gross: n(6),
      status: STATUS[f[8]],
      claimed: n(9),
      otherChildren: n(11),
      insurance: n(13),
      childCare: n(15),
    },
  });
};
const pair = (s: string) => s.replaceAll("%", "").split(" ").map(Number);

describe("Michigan against the state's calculator", () => {
  it.each(rows as Row[])("%j", (f, want) => {
    const r = run(f, true);
    const [payer, total] = want[0].split(" ");
    expect([r.payer.toUpperCase(), r.total]).toEqual([payer, Number(total)]);
    // Four of the rows are a penny apart in federal tax, where the tax ends in half a cent.
    const near = (got: number[], k: number) =>
      got.forEach((v, j) => expect(Math.abs(v - pair(want[k])[j])).toBeLessThan(0.0101));
    const { a, b } = r.parents;
    near([a.federal, b.federal], 1);
    near([a.state, b.state], 2);
    near([a.payroll, b.payroll], 3);
    near([a.net, b.net], 4);
    near([r.share.a * 100, r.share.b * 100], 5);
    near([r.base.a.amount, r.base.b.amount], 6);
    near([r.credit.a, r.credit.b], 8);
    // The results page counts these from the side of the parent who pays in the end.
    const side = r.basePayer === r.payer ? 1 : -1;
    const own = r.payer === "a" ? 0 : 1;
    const paid = [7, 9, 10, 11].map((k) => pair(want[k])[own]);
    expect(
      [r.baseAfterTime, r.care, r.insurance, r.medical].map((v) => Math.round(side * v) + 0),
    ).toEqual(paid);
  });

  it("stays within $40 of the state's total when it follows the manual instead", () => {
    const gaps = (rows as Row[]).map(([f, want]) => {
      const r = run(f, false);
      const signed = r.payer === "a" ? r.total : -r.total;
      const [payer, total] = want[0].split(" ");
      return Math.abs(signed - (payer === "A" ? Number(total) : -Number(total)));
    });
    expect(Math.max(...gaps)).toBeLessThanOrEqual(40);
  });
});

describe("Michigan rules", () => {
  it("puts the health insurance floor at 133% of the 2026 poverty level (MCSF 3.05(A)(2)(a))", () => {
    expect(MI_COVERAGE_FLOOR).toBe(1768.9);
  });

  it("has a parent at or under $1,255 pay 10% of net income (MCSF 3.02(C))", () => {
    const r = calculateMi({
      children: 1,
      nightsA: 365,
      noMedical: true,
      a: { untaxed: 3000 },
      b: { untaxed: 1255 },
    });
    expect([r.payer, r.total]).toEqual(["b", 126]);
  });

  it("starts the table at nothing", () => {
    expect(miTable(0, 1)).toBe(0);
  });
});
