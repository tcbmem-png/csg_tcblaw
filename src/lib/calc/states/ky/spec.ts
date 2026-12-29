/**
 * Kentucky runtime spec: income_shares_gross, KRS 403.211, 403.212, 403.2122.
 *
 * The statute does not say how to read the table between its $100 rows, or how
 * far to round the income shares. Both come from the Commonwealth's own
 * calculator (kentuckychildsupport.ky.gov), run December 29, 2026: the nearest
 * $100 row with $50 going up, and shares to a tenth of a percent.
 */
import type { IncomeSharesSpec } from "../../core/spec";
import { lookupScheduleAmount, type IncomeShareScheduleConfig } from "../../core/schedule";
import type { DayBandCreditParams } from "../../core/parenting";
import type { PayorAloneLesserParams } from "../../core/low-income";
import { KY_BCSO_SCHEDULE, KY_SCHEDULE_CAP, KY_SCHEDULE_MAX_CHILDREN } from "./schedule";

export const KY_SCHEDULE_CONFIG: IncomeShareScheduleConfig = {
  rows: KY_BCSO_SCHEDULE,
  maxChildren: KY_SCHEDULE_MAX_CHILDREN,
  cap: KY_SCHEDULE_CAP,
  aboveCap: { behavior: "discretionary_floor" }, // KRS 403.212(7)
  convention: "nearest_100",
};

/** KRS 403.2122(4). */
const KY_PARENTING_PARAMS: DayBandCreditParams = {
  bands: [
    { fromDays: 88, credit: 0.15 },
    { fromDays: 116, credit: 0.205 },
    { fromDays: 130, credit: 0.25 },
    { fromDays: 143, credit: 0.305 },
    { fromDays: 153, credit: 0.36 },
    { fromDays: 163, credit: 0.42 },
    { fromDays: 173, credit: 0.485 },
    { fromDays: 182, credit: 0.5 },
  ],
  equalDays: 182.5,
  notes: {
    noCredit: (days) =>
      `No shared parenting time credit is in this number. It starts at 88 days a year; ${days} were entered (KRS 403.2122(2)).`,
    credit: (days, percent) =>
      `${days} days a year gives a shared parenting time credit of ${Number(percent.toFixed(1))} percent of the basic obligation (KRS 403.2122(4)). The time has to be court-ordered or exercised by consent, and a court has discretion over the credit, including when the parent receiving support gets KCHIP, KTAP, SNAP or Medicaid.`,
  },
};

const KY_LOW_INCOME_PARAMS: PayorAloneLesserParams = {
  incomeLimit: { 1: 1100, 2: 1300, 3: 1400, 4: 1500, 5: 1500, 6: 1600 }, // 403.212(5)(b)
  minimum: 60, // 403.212(6)
  tableAmount: (income, numChildren) =>
    lookupScheduleAmount(KY_SCHEDULE_CONFIG, income, numChildren).bcso,
  notes: {
    reserve: (limit) =>
      `The paying parent's adjusted income is $${limit.toLocaleString("en-US")} or less, so the self-support reserve applies. The amount is read from the table at that parent's income alone, because it is lower than the ordinary amount (KRS 403.212(5)(b), (c)).`,
    minimum: (min) => `Kentucky's minimum is $${min} a month (KRS 403.212(6)).`,
    creditExceedsShare:
      "The shared parenting time credit is larger than this parent's share, so nothing is owed. The Commonwealth's calculator shows a negative figure here.",
    otherParentPays:
      "The shared parenting time credit is larger than the share of the parent with fewer days, so the other parent pays the difference. The statute does not spell this out. It is how the Commonwealth's calculator treats it.",
  },
};

export const KY_INCOME_SHARES_SPEC: IncomeSharesSpec = {
  code: "KY",
  model: "income_shares_gross",
  schedule: KY_SCHEDULE_CONFIG,
  soleEarnerPremiumOffGross: true,
  aboveCapNote:
    "Combined income is above $30,000 a month, so the amount is up to the court (KRS 403.212(7)). This number uses the $30,000 row.",
  parenting: { model: "day_band_credit", params: KY_PARENTING_PARAMS },
  lowIncome: {
    model: "payor_alone_lesser",
    params: KY_LOW_INCOME_PARAMS,
    appliesTo: "with_add_ons",
  },
  minimumOrder: null,
  rounding: { finalOrder: "nearest_cent", incomeShare: "nearest_0.1pct" },
};
