import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { calculateMo, moCareCredit, moSchedule, moTimePercent } from "../calc";
import { MO_SCHEDULE } from "../scale";

// No official calculator was found on December 29, 2026. These are the court's own printed examples and tables.
describe("Missouri against the examples in the Form 14 directions (SCR 88.01, January 2026)", () => {
  it("Exhibit 1: $5,000 receiving, $2,000 paying, one child", () => {
    const r = calculateMo({
      a: { gross: 5000, extra: 250 },
      b: { gross: 2000, insurance: 100 },
      children: 1,
      nightsA: 365,
    });
    expect([r.share.a, r.share.b, r.basic, r.extras]).toEqual([71.4, 28.6, 1131, 350]);
  });

  it("Exhibits 1 and 2 reach $298 and $700 from the $1,040 they print on line 5", () => {
    // The exhibits print $1,040 for $7,000; the 2026 schedule says $1,131.
    expect(Math.round((1040 + 350) * 0.286) - 100).toBe(298);
    expect(Math.round((1040 + 500) * 0.714) - 400).toBe(700);
  });

  it("line 6a example: $650 of care for two children at $1,832 leaves $495", () => {
    expect(650 - moCareCredit(650, 1832, 2)).toBe(495);
  });

  it("third party example: $2,400 and $3,100 split 44% and 56%", () => {
    const r = calculateMo({ a: { gross: 2400 }, b: { gross: 3100 }, children: 1, nightsA: 0 });
    expect([Math.round(r.share.a), Math.round(r.share.b)]).toEqual([44, 56]);
  });
});

describe("Missouri tables and steps", () => {
  it("holds the court's schedule exactly", () => {
    const text = MO_SCHEDULE.map((r, i) => [1300 + i * 50, ...r].join("x")).join("\n");
    expect(createHash("sha256").update(text).digest("hex").slice(0, 16)).toBe("983fedc57707d748");
  });

  it("reads the nearest $50, with $25 and $75 going up (line 5)", () => {
    expect([1000, 1324, 1325, 2074, 2075, 90000].map((n) => moSchedule(n, 1))).toEqual([
      60, 60, 91, 412, 421, 3332,
    ]);
  });

  it("steps the overnight credit (line 11)", () => {
    expect([35, 36, 72, 73, 109, 110, 120, 137, 180, 181, 183].map(moTimePercent)).toEqual([
      0, 6, 6, 9, 10, 13, 17, 25, 33, 34, 34,
    ]);
  });

  it("uses the lower of two calculations in the shaded area (line 5)", () => {
    // $1,500 paying and $4,500 receiving, one child: 25% of $1,041 is $260; $1,500 alone is $184.
    const r = calculateMo({ a: { gross: 4500 }, b: { gross: 1500 }, children: 1, nightsA: 365 });
    expect(r.basic).toBe(moSchedule(6000, 1));
    expect([r.low, r.usesLow, r.support]).toEqual([true, true, 184]);
  });

  it("leaves the low-income step off past the shaded area", () => {
    const at = (gross: number) =>
      calculateMo({ a: { gross: 4500 }, b: { gross }, children: 1, nightsA: 365 }).low;
    expect([at(1774), at(1775)]).toEqual([true, false]);
  });

  it("holds back the overnight credit when the receiving parent is at or under the line 11 figure", () => {
    const at = (gross: number) =>
      calculateMo({ a: { gross }, b: { gross: 6000 }, children: 1, nightsA: 265 });
    expect([at(1750).timeAllowed, at(1751).timeAllowed]).toEqual([false, true]);
    expect(at(1750).timeMay).toBe(false);
  });

  it("presumes the higher earner pays when time is equal (In General D)", () => {
    const r = calculateMo({ a: { gross: 7000 }, b: { gross: 3000 }, children: 2, nightsA: 183 });
    expect([r.equal, r.payer, r.percent]).toEqual([true, "a", 34]);
  });

  it("takes other children at home from the schedule on line 1 alone, less support received (line 2c)", () => {
    const r = calculateMo({
      a: { gross: 4000, otherChildren: 1, otherChildrenSupport: 200, maintenanceReceived: 300 },
      b: { gross: 5000, otherSupport: 400, maintenancePaid: 300 },
      children: 1,
      nightsA: 365,
    });
    expect(r.parents.a.adjusted).toBe(4000 + 300 - (753 - 200));
    expect(r.parents.b.adjusted).toBe(4300);
  });
});
