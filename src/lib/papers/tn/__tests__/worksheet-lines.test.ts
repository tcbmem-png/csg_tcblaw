import { describe, expect, it } from "vitest";
import { calculate, defaultInputs } from "@/lib/calc/calc";
import type { CalcInputs } from "@/lib/calc/types";
import { worksheetLines } from "../worksheet-lines";

const family = (over: Partial<CalcInputs>): CalcInputs => ({ ...defaultInputs(), ...over });

/** Small repeatable random source, so a miss can be run again. */
function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

describe("Tennessee worksheet lines, Rule 1240-02-04-.08", () => {
  it("Line 6a: the rule's own example, 145 days", () => {
    // .08(2)(c)8: BCSO $1,000, PRP at 40%, 145 days = $235.62. Same formula here
    // at the schedule's own BCSO.
    const i = family({
      parentAGrossMonthly: 2000,
      parentBGrossMonthly: 3000,
      numChildren: 1,
      parentingType: "custom",
      parentADays: 220,
      parentBDays: 145,
    });
    const w = worksheetLines(i);
    const bcso = w.l4[0]!;
    expect(w.l6a[1]).toBeCloseTo(bcso * 0.4 * ((2 / 182.5) * 145 - 1), 6);
    expect(0.4 * 1000 * ((2 / 182.5) * 145 - 1)).toBeCloseTo(235.62, 2);
    expect(w.l4a).toEqual([0, expect.closeTo(bcso * 0.6, 6)]);
  });

  it("Line 10 is a share of what the OTHER parent pays, and Line 12 includes it", () => {
    // .08(2)(d)6 and .08(2)(e)1. Father earns 60% and Mother pays $500 child care.
    const i = family({
      parentAGrossMonthly: 2000,
      parentBGrossMonthly: 3000,
      numChildren: 1,
      childcareMonthly: 500,
      childcarePaidBy: "parent_a",
    });
    const w = worksheetLines(i);
    expect(w.l9).toEqual([500, 0]);
    expect(w.l10[0]).toBe(0);
    expect(w.l10[1]).toBeCloseTo(300, 6);
    expect(w.pcso).toBe(Math.round(w.l7[1]! + 300));
    expect(w.l14).toEqual([null, null]);
    expect(w.final).toBe(w.pcso);
  });

  it("Line 12 stops at the statutory threshold, .08(2)(e)1(iii)", () => {
    const i = family({ parentAGrossMonthly: 0, parentBGrossMonthly: 40000, numChildren: 1 });
    const w = worksheetLines(i);
    expect(w.pcsoUncapped).toBeGreaterThan(2100);
    expect(w.pcso).toBe(2100);
    expect(w.final).toBe(2100);
  });

  it("Equal time: Parent 1 stands in as primary, .08(2)(c)1(iii)", () => {
    const w = worksheetLines(
      family({ parentAGrossMonthly: 5000, parentBGrossMonthly: 2000, parentingType: "equal" }),
    );
    expect(w.l4[0]).toBeGreaterThan(0);
    expect(w.arp).toBe(1);
    expect(w.payer).toBe(0);
  });

  it("agrees with the calculator on 4,000 made-up families", () => {
    const next = rng(20261229);
    const pick = <T>(xs: T[]) => xs[Math.floor(next() * xs.length)];
    const misses: string[] = [];
    for (let n = 0; n < 4000; n++) {
      const a = Math.floor(next() * 366);
      const money = (max: number) => (next() < 0.5 ? 0 : Math.round(next() * max));
      const i = family({
        parentAGrossMonthly: Math.round(next() * (next() < 0.4 ? 2500 : 16000)),
        parentBGrossMonthly: Math.round(next() * (next() < 0.4 ? 2500 : 16000)) + 1,
        numChildren: pick([1, 2, 3, 4, 5]),
        parentingType: pick(["standard", "equal", "custom", "custom"]),
        arpForStandard: pick(["parent_a", "parent_b"]),
        parentADays: a,
        parentBDays: 365 - a,
        healthPremiumMonthly: money(500),
        healthPaidBy: pick(["parent_a", "parent_b"]),
        childcareMonthly: money(1200),
        childcarePaidBy: pick(["parent_a", "parent_b"]),
        uninsuredMedicalMonthly: money(200),
        uninsuredMedicalPaidBy: pick(["parent_a", "parent_b", "split_pro_rata"]),
        parentAFederalBenefit: next() < 0.1 ? 400 : 0,
        parentBFederalBenefit: next() < 0.1 ? 400 : 0,
      });
      const o = calculate(i);
      const w = worksheetLines(i, pick([0, 1]) as 0 | 1, o);
      const beforeBenefit = Math.abs(o.allInMonthlyFromA - o.federalBenefitOffsetFromA);
      const want = o.minimumOrderApplied ? 100 : w.capped ? o.pcsoStatutoryMax : beforeBenefit;
      const line = o.minimumOrderApplied ? w.final : w.pcso;
      if (
        Math.abs(line - want) > 1 ||
        (!o.minimumOrderApplied && Math.abs(w.l14[0] ?? w.l14[1] ?? 0) > 1)
      )
        misses.push(JSON.stringify({ line, want, dev: w.l14, min: o.minimumOrderApplied, i }));
    }
    expect(misses.slice(0, 3)).toEqual([]);
    expect(misses.length).toBe(0);
  });
});
