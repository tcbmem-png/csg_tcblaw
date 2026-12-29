/**
 * Presumptive statutory minimum, tested after add-ons: Va. Code § 20-108.2(B).
 *
 * The payor owes at least the minimum when the computed obligation is lower,
 * including when it is zero because the payor has no income. Uses payorIsA so
 * the direction is known at zero.
 */
import type { LowIncomeStrategy } from "./types";

export interface StatutoryMinimumParams {
  minimum: number;
  note: (minimum: number) => string;
}

export const statutoryMinimum: LowIncomeStrategy<StatutoryMinimumParams> = (input, p) => {
  const obligorIsA = input.payorIsA ?? input.presumptiveFromA >= 0;
  const owed = obligorIsA ? input.presumptiveFromA : -input.presumptiveFromA;
  if (owed >= p.minimum) {
    return {
      presumptiveAfterAdjustment: input.presumptiveFromA,
      applied: false,
      note: null,
      collapsedToZero: false,
      obligorIsA,
    };
  }
  return {
    presumptiveAfterAdjustment: obligorIsA ? p.minimum : -p.minimum,
    applied: false, // no reserve; only the minimum
    note: p.note(p.minimum),
    collapsedToZero: false,
    obligorIsA,
    minimumApplied: true,
  };
};
