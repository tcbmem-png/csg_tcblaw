/**
 * The 15 percent test for changing an order.
 * Tenn. Comp. R. & Regs. 1240-02-04-.05(2) and (4), and Lines 13a to 13c of the
 * worksheet, 1240-02-04-.08(2)(e)2 to 4. Tenn. Code Ann. § 36-5-101(g)(1).
 */
export type PayPeriod = "monthly" | "semimonthly" | "biweekly" | "weekly";

const PER_YEAR: Record<PayPeriod, number> = {
  monthly: 12,
  semimonthly: 24,
  biweekly: 26,
  weekly: 52,
};

export function toMonthly(amount: number, period: PayPeriod): number {
  return Math.round(((amount * PER_YEAR[period]) / 12) * 100) / 100;
}

export interface Variance {
  /** Line 13a: the presumptive amount in the current order. */
  current: number;
  proposed: number;
  /** Line 13b: 15 percent of Line 13a. */
  required: number;
  /** Line 13c: how far apart the two amounts are. */
  actual: number;
  met: boolean;
  change: "up" | "down" | "none";
  /** The new numbers have the other parent paying. */
  payerFlips: boolean;
}

export const SIGNIFICANT = 0.15;

export function significantVariance(
  current: number,
  proposed: number,
  payerFlips = false,
): Variance {
  const signed = payerFlips ? -proposed : proposed;
  // Work in cents so 15% of 460 is exactly 69.
  const cents = (n: number) => Math.round(n * 100);
  const requiredCents = (cents(current) * 15) / 100;
  const actualCents = Math.abs(cents(signed) - cents(current));
  return {
    current,
    proposed,
    required: requiredCents / 100,
    actual: actualCents / 100,
    met: actualCents > 0 && actualCents >= requiredCents,
    change: actualCents === 0 ? "none" : signed > current ? "up" : "down",
    payerFlips: payerFlips && proposed > 0,
  };
}
