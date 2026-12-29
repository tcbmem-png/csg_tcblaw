/**
 * South Carolina runtime spec: income_shares_gross, S.C. Code Regs. 114-4710 to
 * 114-4750, amended effective February 23, 2024.
 *
 *  - The regulation leaves rows, share rounding and the 1.5 rounding open. All
 *    three follow the state's calculator: nearest $50 row, shares to 0.1%, the
 *    shared obligation to the dollar, exact halves to the even number.
 *  - Worksheet A: share of (basic + expenses), less what the payor pays directly.
 *  - Shaded area: the schedule amount on the payor's income alone, 114-4720(A)(11).
 *    The state's calculator does not apply this. The regulation says "must."
 *  - Worksheet C, more than 109 nights each: basic x 1.5, each share times the
 *    other parent's part of the year, offset. 110 to 128 nights steps down from
 *    Worksheet A, 114-4730(A)(3).
 */
import type { IncomeSharesSpec } from "../../core/spec";
import {
  lookupScheduleAmount,
  roundHalfEven,
  type IncomeShareScheduleConfig,
} from "../../core/schedule";
import type { SharedCustodyCrossMultiplyParams } from "../../core/parenting";
import type { PayorAloneShadedParams } from "../../core/low-income";
import {
  SC_BCSO_SCHEDULE,
  SC_SCHEDULE_CAP,
  SC_SCHEDULE_MAX_CHILDREN,
  SC_SHADED_THROUGH,
} from "./schedule";

export const SC_SCHEDULE_CONFIG: IncomeShareScheduleConfig = {
  rows: SC_BCSO_SCHEDULE,
  maxChildren: SC_SCHEDULE_MAX_CHILDREN,
  cap: SC_SCHEDULE_CAP,
  aboveCap: { behavior: "flat_top_row" },
  convention: "nearest_50_even",
};

/** Residential parent's gross above which care is netted, 114-4720(A)(14). */
const CARE_THRESHOLD: Record<number, number> = {
  1: 3200,
  2: 4600,
  3: 6000,
  4: 6785,
  5: 7650,
  6: 8400,
};

export const scChildCareNet = (monthly: number, childrenInCare: number, gross: number): number => {
  const kids = Math.max(1, Math.min(6, childrenInCare));
  if (gross <= CARE_THRESHOLD[kids]) return monthly;
  return monthly - Math.min(0.27 * monthly, kids === 1 ? 68 : 135);
};

const usd = (n: number) => `$${n.toLocaleString("en-US")}`;

/** Incomes that read a shaded row: up to $25 past the last one. */
const shadedLimit = (row: number) => row + 25;

const SC_PARENTING_PARAMS: SharedCustodyCrossMultiplyParams = {
  multiplier: 1.5,
  trigger: { type: "overnight_threshold", thresholdOvernights: 110 },
  creditMethod: "cross_multiply_time_share",
  boundary: "none",
  roundAdjusted: roundHalfEven,
  graduated: { from: 110, through: 128, divisor: 18 },
  notSharedNote: (nights) =>
    `This is Worksheet A. South Carolina's shared custody worksheet starts at more than 109 nights a year with each parent; ${nights} were entered.`,
};

const SC_LOW_INCOME_PARAMS: PayorAloneShadedParams = {
  shadedThrough: Object.fromEntries(
    Object.entries(SC_SHADED_THROUGH).map(([k, v]) => [k, shadedLimit(v)]),
  ),
  tableAmount: (income, numChildren) =>
    lookupScheduleAmount(SC_SCHEDULE_CONFIG, income, numChildren).bcso,
  note: (limit) =>
    `The paying parent's income is in the shaded area of the schedule, which runs to ${usd(limit - 25)} a month for this number of children. The amount is read on that income alone, and insurance and child care are left out (Regs. 114-4720(A)(11)). The state's own calculator does not apply this rule, so its number can differ.`,
};

export const SC_INCOME_SHARES_SPEC: IncomeSharesSpec = {
  code: "SC",
  model: "income_shares_gross",
  schedule: SC_SCHEDULE_CONFIG,
  otherChildrenCredit: { factor: 0.75 },
  childCareNet: scChildCareNet,
  aboveCapNote:
    "Combined income is above $40,000 a month. The schedule stops there, and the court sets support case by case. This number uses the $40,000 row only as a reference.",
  parenting: { model: "shared_custody_cross_multiply", params: SC_PARENTING_PARAMS },
  lowIncome: {
    model: "payor_alone_shaded",
    params: SC_LOW_INCOME_PARAMS,
    appliesTo: "with_add_ons",
    skippedNote: (agi, n) =>
      agi <= shadedLimit(SC_SHADED_THROUGH[n])
        ? "The paying parent's income is in the shaded area of the schedule. The regulation protects that income but does not say how that works with shared custody. This number does not apply it."
        : null,
  },
  minimumOrder: null,
  rounding: { finalOrder: "nearest_cent", incomeShare: "nearest_0.1pct" },
};
