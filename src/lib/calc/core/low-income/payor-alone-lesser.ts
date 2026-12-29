/**
 * Self-support reserve worked on the payor's income alone (KY, KRS 403.212(5)(b),
 * (c) and (6), 403.2122(3)(c)).
 *
 * A payor at or under the income limit for the number of children owes the lesser
 * of the ordinary amount and the table amount at the payor's own income. Add-ons
 * are divided by income share on both sides of that comparison. The flat minimum
 * applies to each side, except to an amount that carries a parenting time credit.
 */
import type { LowIncomeStrategy } from "./types";

export interface PayorAloneLesserParams {
  /** Income limit by number of children; the last entry covers more children. */
  incomeLimit: Record<number, number>;
  minimum: number;
  /** Table amount at one parent's income. */
  tableAmount: (income: number, numChildren: number) => number;
  notes: {
    reserve: (limit: number) => string;
    minimum: (minimum: number) => string;
    creditExceedsShare: string;
    otherParentPays: string;
  };
}

export const payorAloneLesser: LowIncomeStrategy<PayorAloneLesserParams> = (input, p) => {
  const obligorIsA = input.payorIsA ?? input.presumptiveFromA >= 0;
  const sign = obligorIsA ? 1 : -1;
  const credited = input.timeCreditApplied ?? false;
  const agi = obligorIsA ? input.aAGI : input.bAGI;
  const limit = p.incomeLimit[input.numChildren];

  const ordinary = sign * input.presumptiveFromA;
  let owed = credited ? ordinary : Math.max(ordinary, p.minimum);
  let minimumApplied = owed > ordinary;
  let note: string | null = minimumApplied ? p.notes.minimum(p.minimum) : null;
  let applied = false;

  if (agi <= limit) {
    const raw = p.tableAmount(agi, input.numChildren) + sign * (input.addOnsFromA ?? 0);
    const reserve = Math.max(raw, p.minimum);
    if (reserve < owed) {
      owed = reserve;
      applied = true;
      minimumApplied = reserve > raw;
      note = p.notes.reserve(limit);
    } else if (owed < 0) {
      owed = 0;
      note = p.notes.creditExceedsShare;
    }
  } else if (owed < 0) {
    note = p.notes.otherParentPays;
  }

  return {
    presumptiveAfterAdjustment: sign * owed,
    applied,
    note,
    collapsedToZero: false,
    obligorIsA,
    minimumApplied,
  };
};
