/**
 * Joint custody with equally shared parenting time.
 *
 * HB 1662 (2026 Miss. Laws ch. 467, eff. July 1, 2026), Miss. Code Ann.
 * § 93-5-24(2)(c): figure the § 43-19-101 award for each parent as if each were
 * the obligor, subtract the lesser from the larger, and the parent with the
 * higher adjusted gross income pays the difference, unless the court finds a
 * deviation is in the child's best interest.
 */
import type { MSOtherParent } from "./types";
import {
  MS_AGI_HIGH_THRESHOLD,
  MS_AGI_LOW_THRESHOLD,
  msStatutoryPercentage,
} from "./data/percentages";

export const MS_EQUAL_CUSTODY_CITE = "Miss. Code Ann. § 93-5-24(2)(c)";

export const MS_EQUAL_CUSTODY_NOTE =
  "Joint custody with equally shared parenting time (since July 1, 2026): the guideline award is figured for each parent, and the parent with the higher adjusted gross income pays the difference, unless the court deviates (Miss. Code Ann. § 93-5-24(2)(c), HB 1662).";

export function defaultMSOtherParent(): MSOtherParent {
  return {
    annualGross: 0,
    annualTaxes: 0,
    annualSocialSecurity: 0,
    annualMandatoryRetirement: 0,
    preexistingSupportAnnual: 0,
    inHomeChildrenDeductionMonthly: 0,
  };
}

/** § 43-19-101(3) monthly AGI, the same steps the main calculator runs. */
export function otherParentMonthlyAGI(p: MSOtherParent): number {
  const annual =
    Math.max(0, p.annualGross) -
    Math.max(0, p.annualTaxes) -
    Math.max(0, p.annualSocialSecurity) -
    Math.max(0, p.annualMandatoryRetirement) -
    Math.max(0, p.preexistingSupportAnnual);
  return Math.max(0, annual / 12 - Math.max(0, p.inHomeChildrenDeductionMonthly));
}

export interface MSEqualCustodyResult {
  percentage: number;
  firstMonthlyAGI: number;
  secondMonthlyAGI: number;
  firstAward: number;
  secondAward: number;
  difference: number;
  payor: "first" | "second" | "none";
  /** § 43-19-101(4): a written finding is needed outside $10,000–$100,000. */
  needsFinding: boolean;
}

export function msEqualCustody(
  firstMonthlyAGI: number,
  secondMonthlyAGI: number,
  numChildren: number,
): MSEqualCustodyResult {
  const percentage = msStatutoryPercentage(numChildren);
  const firstAward = firstMonthlyAGI * percentage;
  const secondAward = secondMonthlyAGI * percentage;
  const outside = (m: number) =>
    m * 12 > MS_AGI_HIGH_THRESHOLD || m * 12 < MS_AGI_LOW_THRESHOLD;
  return {
    percentage,
    firstMonthlyAGI,
    secondMonthlyAGI,
    firstAward,
    secondAward,
    difference: Math.abs(firstAward - secondAward),
    payor:
      firstMonthlyAGI > secondMonthlyAGI
        ? "first"
        : firstMonthlyAGI < secondMonthlyAGI
          ? "second"
          : "none",
    needsFinding: outside(firstMonthlyAGI) || outside(secondMonthlyAGI),
  };
}
