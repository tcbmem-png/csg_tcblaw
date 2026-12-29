import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { calculateWv, wvTable } from "../calc";
import { WV_SCHEDULE } from "../scale";

// The state has no calculator of its own (December 29, 2026). These follow the Code and its worksheets.
describe("West Virginia (W. Va. Code § 48-13-101 et seq.)", () => {
  it("holds the table in § 48-13-301 exactly", () => {
    const text = WV_SCHEDULE.map((r, i) => [550 + i * 50, ...r].join("x")).join("\n");
    expect(createHash("sha256").update(text).digest("hex").slice(0, 16)).toBe("321ea4e7f91f1bf4");
    // § 48-13-303 repeats the last row.
    expect(WV_SCHEDULE.at(-1)).toEqual([2527, 3719, 4342, 4850, 5335, 5799]);
  });

  it("uses $50 under the table and the last row over it (§§ 48-13-302, 48-13-303)", () => {
    expect([549, 550, 574, 575, 35000, 50000].map((n) => wvTable(n, 1))).toEqual([
      50, 101, 101, 110, 2527, 2527,
    ]);
    const r = calculateWv({
      a: { gross: 0 },
      b: { gross: 45000 },
      children: 2,
      nightsA: 365,
    });
    expect([r.support, r.higher]).toEqual([3719, 3719 + 1290]);
  });

  it("runs Worksheet A (§ 48-13-403)", () => {
    // $5,000 together, one child: $782. Care $400 counts at $300, insurance $100. 60% of $1,182, less the $100 paid.
    const r = calculateWv({
      a: { gross: 2000, childCare: 400 },
      b: { gross: 3000, insurance: 100 },
      children: 1,
      nightsA: 300,
    });
    expect([r.basic, r.extras, r.payer]).toEqual([782, 400, "b"]);
    expect(r.support).toBeCloseTo(609.2, 6);
  });

  it("counts child care in full under the § 48-13-601 incomes", () => {
    const at = (gross: number) =>
      calculateWv({ a: { gross, childCare: 400 }, b: { gross: 3000 }, children: 1, nightsA: 365 })
        .extras;
    expect([at(1149), at(1150)]).toEqual([400, 300]);
  });

  it("runs the ability to pay step under $2,600 (§ 48-13-404)", () => {
    const at = (gross: number) =>
      calculateWv({ a: { gross: 2000 }, b: { gross }, children: 2, nightsA: 365 });
    expect(at(1500).support).toBeCloseTo(203, 6);
    expect(at(1200).support).toBe(50);
    expect([at(2599).low, at(2600).low]).toEqual([true, false]);
  });

  it("runs Worksheet B past 127 days with each parent (§ 48-13-502)", () => {
    const run = (nightsA: number) =>
      calculateWv({
        a: { gross: 2000, childCare: 400 },
        b: { gross: 3000, insurance: 100 },
        children: 1,
        nightsA,
      });
    expect([run(238).extended, run(237).extended, run(127).extended]).toEqual([false, true, false]);
    const r = run(215);
    // Line 10: 782 x 1.6 = 1,251.20. A owes 40% for 150 days, B 60% for 215 days. Line 14: B's 60% of 400 less 100.
    const basic = 1251.2 * 0.6 * (215 / 365) - 1251.2 * 0.4 * (150 / 365);
    expect(r.payer).toBe("b");
    expect(r.support).toBeCloseTo(basic + 140, 6);
  });

  it("takes off other children, student loans and half of overtime (§§ 48-1-202, 48-1-228, 48-13-202)", () => {
    const r = calculateWv({
      a: { gross: 3000, overtime: 400, otherChildren: 1, studentLoan: 2000 },
      b: { gross: 4000 },
      children: 1,
      nightsA: 365,
    });
    expect(r.parents.a.adjusted).toBeCloseTo(3200 - 0.75 * wvTable(3200, 1) - 800, 6);
  });
});
