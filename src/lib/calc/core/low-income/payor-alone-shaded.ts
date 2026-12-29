/**
 * Shaded-area self-support reserve (NC guidelines, AOC-A-162).
 *
 * When the payor's own income falls in the shaded area for that number of
 * children, support is the schedule amount at the payor's income alone. It
 * replaces the income-share figure outright, with no lesser-of comparison, and
 * child care, premiums and other expenses stay out of it.
 */
import type { LowIncomeStrategy } from "./types";

export interface PayorAloneShadedParams {
  /** Last shaded row, by number of children. */
  shadedThrough: Record<number, number>;
  /** Schedule amount at one parent's income. */
  tableAmount: (income: number, numChildren: number) => number;
  note: (shadedThrough: number) => string;
}

export const payorAloneShaded: LowIncomeStrategy<PayorAloneShadedParams> = (input, p) => {
  const obligorIsA = input.payorIsA ?? input.presumptiveFromA >= 0;
  const agi = obligorIsA ? input.aAGI : input.bAGI;
  const limit = p.shadedThrough[input.numChildren];
  if (agi > limit) {
    return {
      presumptiveAfterAdjustment: input.presumptiveFromA,
      applied: false,
      note: null,
      collapsedToZero: false,
      obligorIsA,
    };
  }
  const owed = p.tableAmount(agi, input.numChildren);
  return {
    presumptiveAfterAdjustment: obligorIsA ? owed : -owed,
    applied: true,
    note: p.note(limit),
    collapsedToZero: false,
    obligorIsA,
    suppressAddOns: true,
    overrideBcso: owed,
  };
};
