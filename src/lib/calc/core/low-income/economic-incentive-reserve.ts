/**
 * AL self-support reserve — Rule 32(C)(5), Ala. R. Jud. Admin.
 *
 * Distinct from TN's shaded-cell SSR and AR's payor-gross recompute, so it is
 * its own registered strategy. The CS-42 SSR flow caps the obligor's order at
 * the income they have available after a reserve, discounted by an
 * economic-incentive factor:
 *   line11 = max(0, obligorMonthlyAGI − reserve)        ($981)
 *   line12 = incentivePct × line11                       (0.85 — ~15% payroll tax)
 *            "If less than $50, enter $50 minimum obligation."
 *   order  = min(line10, line12)                          (Line 13)
 * Line 10 is the obligor's share of the TOTAL obligation, childcare and health
 * coverage included, less what the obligor pays directly, so AL runs this with
 * appliesTo "with_add_ons". (The zero-dollar provision for no-income obligors is
 * not modeled here.)
 * On CS-42-S (shared custody) the whole SSR flow is
 * suppressed upstream by the parenting strategy (Rule 32(C)(7)(e)).
 */
import type {
  LowIncomeInput,
  LowIncomeResult,
  LowIncomeStrategy,
} from "./types";

export interface EconomicIncentiveReserveParams {
  /** Monthly self-support reserve. AL: 981. */
  reserve: number;
  /** Economic-incentive multiplier on income-available-after-reserve. AL: 0.85. */
  incentivePct: number;
  /** Rebuttable minimum order when the SSR floors available income. AL: 50. */
  minimumOrder: number;
  /** Builds the per-application note. */
  noteBuilder: (cappedTo: number, reserve: number) => string;
}

export const economicIncentiveReserve: LowIncomeStrategy<
  EconomicIncentiveReserveParams
> = (input, p) => {
  const { presumptiveFromA, aAGI, bAGI } = input;
  const absPresumptive = Math.abs(presumptiveFromA);

  if (absPresumptive === 0) {
    return {
      presumptiveAfterAdjustment: presumptiveFromA,
      applied: false,
      note: null,
      collapsedToZero: false,
      obligorIsA: false,
    };
  }

  const obligorIsA = presumptiveFromA > 0;
  const obligorAgi = obligorIsA ? aAGI : bAGI;
  const line11 = Math.max(0, obligorAgi - p.reserve);
  const available = p.incentivePct * line11;
  const line12 = Math.max(p.minimumOrder, available);

  // SSR only bites if it would reduce the obligation below the presumptive.
  if (line12 >= absPresumptive) {
    return {
      presumptiveAfterAdjustment: presumptiveFromA,
      applied: false,
      note: null,
      collapsedToZero: false,
      obligorIsA,
    };
  }

  const finalAbs = line12;
  const minimumApplied = available < p.minimumOrder;

  return {
    presumptiveAfterAdjustment: obligorIsA ? finalAbs : -finalAbs,
    applied: true,
    note: p.noteBuilder(finalAbs, p.reserve),
    collapsedToZero: finalAbs < 1,
    obligorIsA,
    suppressAddOns: true,
    minimumApplied,
  };
};
