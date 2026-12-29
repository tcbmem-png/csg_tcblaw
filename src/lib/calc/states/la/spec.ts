/**
 * Louisiana runtime spec — income_shares_gross, La. R.S. 9:315 et seq.
 * Translated verbatim from the doctrine pack (CSG/01_States/LA/LA_StateSpec.json,
 * lastVerified 2026-06-14); primary-source verified — not re-derived.
 *
 * LA specifics, all handled by registered core pieces:
 *  - between two schedule rows the obligation is worked out proportionally
 *    (R.S. 9:315.13(B)). The DCFS worksheet does the same: $7,030, 1 child
 *    gives $1,129.40 (run live December 29, 2026).
 *  - shared custody (9:315.9): the shared_custody_cross_multiply strategy with
 *    multiplier 1.5, qualitative trigger, cross_multiply_time_share credit, and
 *    a CEILING (capped at the obligor's domiciliary amount — 9:315.9(A)(7)).
 *  - split custody (9:315.10): per-group worksheet + offset, via the core
 *    orchestrator's splitCustody input.
 *  - above $50,000 (the 2025 table's top row) that row is a discretionary floor
 *    (Falterman); no marginal formula.
 *  - the self-sufficiency floor is built into the schedule's lowest row, so
 *    there is no separate low-income strategy or minimum-order floor.
 *
 * Schedule data refreshed 2026-06-15 to the DCFS OBWS 2025 table (dated
 * 2024-12-16); the prior 2021 table understated every order by ~10%. See
 * CSG/06_State_Forms/LA/LA_Oracle_Check_FINDING.md.
 */
import type { IncomeSharesSpec } from "../../core/spec";
import type { IncomeShareScheduleConfig } from "../../core/schedule";
import type { SharedCustodyCrossMultiplyParams } from "../../core/parenting";
import { LA_BCSO_SCHEDULE, LA_SCHEDULE_CAP, LA_SCHEDULE_MAX_CHILDREN } from "./schedule";

export const LA_SCHEDULE_CONFIG: IncomeShareScheduleConfig = {
  rows: LA_BCSO_SCHEDULE,
  maxChildren: LA_SCHEDULE_MAX_CHILDREN,
  cap: LA_SCHEDULE_CAP,
  // La. R.S. 9:315.13(C)(1) / Falterman: above $50,000 the highest tabulated
  // amount is a floor; additions are discretionary on needs findings.
  aboveCap: { behavior: "discretionary_floor" },
  convention: "interpolate_linear",
};

const LA_PARENTING_PARAMS: SharedCustodyCrossMultiplyParams = {
  multiplier: 1.5, // 9:315.9(A)(2)
  trigger: { type: "qualitative_shared_custody", thresholdOvernights: null },
  creditMethod: "cross_multiply_time_share", // 9:315.9(A)(3)
  boundary: "ceiling", // 9:315.9(A)(7) — cap at domiciliary amount, never a floor
  notSharedNote: (nights) =>
    `This is the sole-custody amount. Shared custody under La. R.S. 9:315.9 is for approximately equal time, which the court decides.${nights > 73 ? " Above 73 days the court may also allow a credit (La. R.S. 9:315.8(E)); none is applied here." : ""}`,
};

export const LA_INCOME_SHARES_SPEC: IncomeSharesSpec = {
  code: "LA",
  model: "income_shares_gross",
  schedule: LA_SCHEDULE_CONFIG,
  parenting: {
    model: "shared_custody_cross_multiply",
    params: LA_PARENTING_PARAMS,
  },
  // The $100 self-sufficiency reserve is built into the schedule's lowest row
  // (9:315(B)(1)); not a separate strategy or minimum-order statute.
  lowIncome: null,
  minimumOrder: null,
  // DCFS OBWS convention: pro-rata share rounded to 0.01% (the displayed
  // percent, e.g. 57.14%) before allocation, order carried to the cent.
  rounding: { finalOrder: "nearest_cent", incomeShare: "nearest_0.01pct" },
};
