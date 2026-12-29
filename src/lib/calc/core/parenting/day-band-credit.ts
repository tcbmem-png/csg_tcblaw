/**
 * Shared parenting time credit read off a chart of days (KY, KRS 403.2122).
 *
 *   obligor's share of the table amount, minus (chart percent x table amount).
 *
 * The obligor is the parent with fewer days. At equal days it is the parent with
 * the higher income (KRS 403.2122(3)(a)1.b). A credit larger than the share turns
 * the result negative for the obligor, which means the other parent pays.
 */
import type { ParentingStrategy } from "./types";

export interface DayBandCreditParams {
  /** Ascending; each band runs up to the next band's first day. */
  bands: readonly { fromDays: number; credit: number }[];
  /** Days used when the screen says "equal" without asking for days. */
  equalDays: number;
  notes: {
    noCredit: (days: number) => string;
    credit: (days: number, percent: number) => string;
  };
}

export const dayBandCredit: ParentingStrategy<DayBandCreditParams> = (input, p) => {
  const { bcso, piA, piB } = input;
  const a = input.parentADays ?? 0;
  const b = input.parentBDays ?? 0;
  const custom = input.parentingType === "custom";
  const equal = input.parentingType === "equal" || (custom && a === b);

  const payorIsA = equal
    ? piA >= piB
    : custom
      ? a < b
      : (input.arpForStandard ?? "parent_a") === "parent_a";
  const days = custom ? Math.min(a, b) : equal ? p.equalDays : 0;
  const credit = p.bands.reduce((c, band) => (days >= band.fromDays ? band.credit : c), 0);

  const owed = (payorIsA ? piA : piB) * bcso - credit * bcso;
  const warnings: string[] = [];
  if (credit > 0) warnings.push(p.notes.credit(days, credit * 100));
  else if (custom) warnings.push(p.notes.noCredit(days));

  return {
    netFromA: payorIsA ? owed : -owed,
    multiplier: null,
    arpIdentity: payorIsA ? "parent_a" : "parent_b",
    band: credit > 0 ? "shared_custody" : "standard",
    arpDays: days,
    warnings,
    timeCreditApplied: credit > 0,
  };
};
