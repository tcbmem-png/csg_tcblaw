import { describe, expect, it } from "vitest";
import fixtures from "../fixtures.json";
import { azBasic, azTime, AZ_RESERVE, calculateAz, type AzInputs } from "../calc";
import { AZ_SCHEDULE } from "../scale";

/** Letters: m maintenance (below zero is paid), c support paid, o other children, h insurance,
 * d child care, e extra. r: adjusted incomes, basic amount, each parent's result. */
interface Fixture extends Partial<
  Record<`${"m" | "c" | "o" | "h" | "d" | "e"}${"a" | "b"}`, number>
> {
  n: number;
  old: number;
  plan: string;
  days: number;
  a: number;
  b: number;
  r: number[];
  p: string | null;
  f: number;
}

function inputs(f: Fixture): AzInputs {
  const parent = (w: "a" | "b") => ({
    income: f[w],
    maintenancePaid: Math.max(0, -(f[`m${w}`] ?? 0)),
    maintenanceReceived: Math.max(0, f[`m${w}`] ?? 0),
    support: f[`c${w}`],
    otherChildren: f[`o${w}`],
    insurance: f[`h${w}`],
    childCare: f[`d${w}`],
    extra: f[`e${w}`],
  });
  const more = f.plan === "E" ? "equal" : f.plan === "A" ? "a" : "b";
  return { a: parent("a"), b: parent("b"), children: f.n, older: f.old, more, days: f.days };
}

const families = (fixtures as Fixture[]).map((f, i) => [i, f] as const);

describe("Arizona, against the court's spreadsheet, version 2.2.1, December 29, 2026", () => {
  it.each(families)("family %i", (_, f) => {
    const r = calculateAz(inputs(f));
    expect([r.a.adjusted, r.b.adjusted, r.basic]).toEqual(f.r.slice(0, 3));
    expect(r.result).toBeCloseTo(f.r[r.from === "a" ? 3 : 4], 1);
    // No payer: under 20 days, the spreadsheet stops at zero. Section X.A.2.b does not.
    if (f.p === null) return;
    expect(r.payer).toBe(f.p);
    expect(r.award).toBe(f.f);
  });
});

const run = (i: Partial<AzInputs>) =>
  calculateAz({ a: {}, b: {}, children: 1, older: 0, more: "a", days: 0, ...i });

describe("Arizona rules", () => {
  it("holds the schedule (Section III.A)", () => {
    expect(AZ_SCHEDULE).toHaveLength(586);
    expect(AZ_SCHEDULE.every((r) => r.length === 6)).toBe(true);
    expect(azBasic(749, 1)).toBe(0);
    expect(azBasic(7000, 1)).toBe(1031);
    expect(azBasic(9000, 1)).toBe(1188);
    expect(azBasic(6000, 2)).toBe(1429);
    expect(azBasic(6025, 2)).toBe(azBasic(6050, 2));
    expect(azBasic(90000, 9)).toBe(azBasic(30000, 6));
  });
  it("reads the parenting time table (Section V.D)", () => {
    expect([19, 20, 110, 142, 143, 163, 164, 182].map(azTime)).toEqual([
      0, 0.025, 0.175, 0.25, 0.325, 0.4, 0.5, 0.5,
    ]);
  });
  it("matches the guidelines' worked examples (Section X.A.2)", () => {
    // Quinn and Billie: equal time; the guidelines round the share to 57% and get $121.50.
    const quinn = { income: 4000, insurance: 250, childCare: 200 };
    expect(run({ a: quinn, b: { income: 3000 }, more: "equal" })).toMatchObject({
      payer: "b",
      timeOff: 515.5,
      award: 119,
    });
    // Leslie and Jamie leave the older-child amount out of the parenting time step: $89.
    const leslie = { income: 3000, insurance: 200 };
    const r = run({ a: leslie, b: { income: 6000 }, older: 1, more: "b", days: 145 });
    expect(r.otherReading.payer).toBe("b");
    expect(Math.abs(r.otherReading.award - 89)).toBeLessThanOrEqual(6);
    expect(r.award).toBeGreaterThan(r.otherReading.award);
  });
  it("keeps the paying parent at the reserve (Section VIII)", () => {
    expect(Math.round(AZ_RESERVE)).toBe(2170);
    const pay = (income: number) => run({ a: { income: 4000 }, b: { income } });
    expect(pay(2400)).toMatchObject({ payer: "b", award: 230, reduced: true });
    expect(pay(1400)).toMatchObject({ payer: "b", award: 0, reduced: true });
    expect(pay(4000).reduced).toBe(false);
  });
  it("tests the reserve on what is owed when the parent with more time pays (Section VIII.D)", () => {
    // $429.87 above the reserve covers all of the $129. The spreadsheet takes it down to $64.
    const r = run({ a: { income: 2600 }, b: { income: 600 }, days: 160 });
    expect(r).toMatchObject({ payer: "a", award: 129, reduced: false });
  });
  it("has the other parent pay when costs pass the share, even with no days (Section X.A.2.b)", () => {
    const r = run({ a: { income: 6000 }, b: { income: 1000, insurance: 500 }, days: 10 });
    expect(r).toMatchObject({ payer: "a", award: 281 });
  });
  it("makes no award below the clearinghouse fee (Section X.A.5)", () => {
    const r = run({ a: { income: 4030 }, b: { income: 4000 }, more: "equal" });
    expect(r).toMatchObject({ award: 0, belowFee: true });
  });
  it("asks nothing of empty input", () => {
    expect(run({})).toMatchObject({ payer: null, award: 0 });
  });
});
