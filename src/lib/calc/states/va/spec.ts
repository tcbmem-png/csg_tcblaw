/**
 * Virginia runtime spec: income_shares_gross, Va. Code § 20-108.2.
 *
 *  - between two rows the obligation is "extrapolated" (subsection B), which is
 *    a straight line between them.
 *  - above $42,500: the $42,500 amount plus 2.6 / 3.4 / 3.8 / 4.2 / 4.6 / 5.0
 *    percent of the excess for one to six children (subsection B).
 *  - shared custody, more than 90 days (G 3): obligation times 1.4, each parent's
 *    share times the other parent's custody share, then offset. Never more than
 *    the sole custody amount (G 3(a)).
 *  - statutory minimum of $68, sole custody only, tested on the noncustodial
 *    parent's obligation after health care and child care (B, G 1).
 */
import type { IncomeSharesSpec } from "../../core/spec";
import type { IncomeShareScheduleConfig } from "../../core/schedule";
import type { SharedCustodyCrossMultiplyParams } from "../../core/parenting";
import type { StatutoryMinimumParams } from "../../core/low-income";
import { VA_BCSO_SCHEDULE, VA_SCHEDULE_CAP, VA_SCHEDULE_MAX_CHILDREN } from "./schedule";

/** Virginia DSS: "the minimum payment amount ... is $68 per month." */
export const VA_STATUTORY_MINIMUM = 68;

export const VA_SCHEDULE_CONFIG: IncomeShareScheduleConfig = {
  rows: VA_BCSO_SCHEDULE,
  maxChildren: VA_SCHEDULE_MAX_CHILDREN,
  cap: VA_SCHEDULE_CAP,
  aboveCap: {
    behavior: "marginal_percent",
    byChildren: {
      1: { rate: 0.026, bcsoAtCap: 3306 },
      2: { rate: 0.034, bcsoAtCap: 4792 },
      3: { rate: 0.038, bcsoAtCap: 5867 },
      4: { rate: 0.042, bcsoAtCap: 6554 },
      5: { rate: 0.046, bcsoAtCap: 7209 },
      6: { rate: 0.05, bcsoAtCap: 7837 },
    },
  },
  convention: "interpolate_linear",
};

const VA_PARENTING_PARAMS: SharedCustodyCrossMultiplyParams = {
  multiplier: 1.4, // G 3(a)(iii)
  // "more than 90 days"; half days count (G 3(c)), so 90.5 qualifies.
  trigger: { type: "overnight_threshold", thresholdOvernights: 90.5 },
  creditMethod: "cross_multiply_time_share", // G 3(b)
  boundary: "ceiling", // G 3(a): the lesser of shared and sole
  notSharedNote: (days) =>
    `This is the sole custody amount. Virginia's shared custody formula starts at more than 90 days a year; ${days} were entered (Va. Code § 20-108.2(G)(3)).`,
};

const VA_MINIMUM_PARAMS: StatutoryMinimumParams = {
  minimum: VA_STATUTORY_MINIMUM,
  note: (min) =>
    `Virginia presumes at least $${min} a month in a sole custody case. The court may go lower for a parent at or under 150 percent of the federal poverty level who cannot pay, and some parents are exempt (Va. Code § 20-108.2(B)).`,
};

export const VA_INCOME_SHARES_SPEC: IncomeSharesSpec = {
  code: "VA",
  model: "income_shares_gross",
  schedule: VA_SCHEDULE_CONFIG,
  parenting: { model: "shared_custody_cross_multiply", params: VA_PARENTING_PARAMS },
  lowIncome: {
    model: "statutory_minimum",
    params: VA_MINIMUM_PARAMS,
    appliesTo: "with_add_ons",
  },
  minimumOrder: null,
  rounding: { finalOrder: "nearest_dollar" },
};
