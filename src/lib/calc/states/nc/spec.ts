/**
 * North Carolina runtime spec: income_shares_gross, N.C.G.S. § 50-13.4(c) and
 * the Child Support Guidelines effective January 1, 2027 (AOC-A-162, Rev. 1/27).
 *
 *  - between two rows the obligation is interpolated.
 *  - Worksheet A: share of (basic + expenses), less what the payor pays directly.
 *    A payor in the shaded area owes the schedule amount on that income alone.
 *  - Worksheet B, 123 or more nights each: basic x 1.5, each parent's share times
 *    the other parent's part of the nights, then offset. No reserve.
 */
import type { IncomeSharesSpec } from "../../core/spec";
import { lookupScheduleAmount, type IncomeShareScheduleConfig } from "../../core/schedule";
import type { SharedCustodyCrossMultiplyParams } from "../../core/parenting";
import type { PayorAloneShadedParams } from "../../core/low-income";
import {
  NC_BCSO_SCHEDULE,
  NC_SCHEDULE_CAP,
  NC_SCHEDULE_MAX_CHILDREN,
  NC_SHADED_THROUGH,
} from "./schedule";

export const NC_SCHEDULE_CONFIG: IncomeShareScheduleConfig = {
  rows: NC_BCSO_SCHEDULE,
  maxChildren: NC_SCHEDULE_MAX_CHILDREN,
  cap: NC_SCHEDULE_CAP,
  aboveCap: { behavior: "flat_top_row" },
  convention: "interpolate_linear",
};

const NC_PARENTING_PARAMS: SharedCustodyCrossMultiplyParams = {
  multiplier: 1.5,
  trigger: { type: "overnight_threshold", thresholdOvernights: 123 },
  creditMethod: "cross_multiply_time_share",
  boundary: "none",
  notSharedNote: (nights) =>
    `This is Worksheet A, primary custody. North Carolina's shared custody worksheet starts at 123 nights a year with each parent; ${nights} were entered.`,
};

const NC_LOW_INCOME_PARAMS: PayorAloneShadedParams = {
  shadedThrough: NC_SHADED_THROUGH,
  tableAmount: (income, numChildren) =>
    lookupScheduleAmount(NC_SCHEDULE_CONFIG, income, numChildren).bcso,
  note: (limit) =>
    `The paying parent's adjusted income is in the shaded area of the schedule, which runs to $${limit.toLocaleString("en-US")} for this number of children. The amount is read at that parent's income alone, and child care and insurance are left out. A court can treat those costs as a reason to deviate. The minimum order is $100 a month under $1,600.`,
};

export const NC_INCOME_SHARES_SPEC: IncomeSharesSpec = {
  code: "NC",
  model: "income_shares_gross",
  schedule: NC_SCHEDULE_CONFIG,
  aboveCapNote:
    "Combined income is above $50,000 a month. The schedule stops there, and the court sets support case by case. This number uses the $50,000 row only as a reference.",
  parenting: { model: "shared_custody_cross_multiply", params: NC_PARENTING_PARAMS },
  lowIncome: {
    model: "payor_alone_shaded",
    params: NC_LOW_INCOME_PARAMS,
    appliesTo: "with_add_ons",
  },
  minimumOrder: null,
  rounding: { finalOrder: "nearest_dollar" },
};
