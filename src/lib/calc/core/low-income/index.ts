/**
 * Low-income adjustment strategy registry. A state's spec selects one by id.
 *
 * Registered:
 *   self_support_reserve — TN (Rule .02(25))
 *
 * To add per state as they land (each with fixtures):
 *   schedule_floor             — order floored at the schedule minimum
 *   low_income_deviation_table — digitized low-income adjustment table
 */
import { selfSupportReserve } from "./self-support-reserve";
import { payorGrossReserve } from "./payor-gross-reserve";
import { economicIncentiveReserve } from "./economic-incentive-reserve";
import { povertyGuidelineReserve } from "./poverty-guideline-reserve";
import { lowIncomeDeviationTable } from "./low-income-deviation-table";
import { obligorNetReserve } from "./obligor-net-reserve";
import { payorAloneLesser } from "./payor-alone-lesser";
import { payorAloneShaded } from "./payor-alone-shaded";
import { statutoryMinimum } from "./statutory-minimum";

export const LOW_INCOME_STRATEGIES = {
  // TN's shaded-cell SSR.
  self_support_reserve: selfSupportReserve,
  // AR's payor-gross-alone SSR + minimum (AO 10 § II(3)) — doctrinally also
  // "self_support_reserve" but a distinct mechanic.
  payor_gross_reserve: payorGrossReserve,
  // AL's economic-incentive SSR + $50 minimum (Rule 32(C)(5)).
  economic_incentive_reserve: economicIncentiveReserve,
  // FL's lesser-of poverty-guideline cap + principle of payment (§ 61.30(6)(a)).
  poverty_guideline_reserve: povertyGuidelineReserve,
  // GA's lesser-of (p)-table cap (O.C.G.A. § 19-6-15(i.1)).
  low_income_deviation_table: lowIncomeDeviationTable,
  // WA's 45%-cap + obligor-net SSR + $50/child minimum (RCW 26.19.065).
  obligor_net_reserve: obligorNetReserve,
  // KY's lesser-of reserve on the payor's income alone (KRS 403.212(5)).
  payor_alone_lesser: payorAloneLesser,
  // NC's shaded area, worked on the payor's income alone (AOC-A-162).
  payor_alone_shaded: payorAloneShaded,
  // VA's presumptive minimum after add-ons (Va. Code § 20-108.2(B)).
  statutory_minimum: statutoryMinimum,
} as const;

export type LowIncomeModel = keyof typeof LOW_INCOME_STRATEGIES;

export * from "./types";
export { selfSupportReserve } from "./self-support-reserve";
export type { SsrParams } from "./self-support-reserve";
export { payorGrossReserve } from "./payor-gross-reserve";
export type { PayorGrossReserveParams } from "./payor-gross-reserve";
export { economicIncentiveReserve } from "./economic-incentive-reserve";
export type { EconomicIncentiveReserveParams } from "./economic-incentive-reserve";
export { povertyGuidelineReserve } from "./poverty-guideline-reserve";
export type { PovertyGuidelineReserveParams } from "./poverty-guideline-reserve";
export { lowIncomeDeviationTable } from "./low-income-deviation-table";
export type {
  LowIncomeDeviationTableParams,
  LowIncomeDeviationTableRow,
} from "./low-income-deviation-table";
export { obligorNetReserve } from "./obligor-net-reserve";
export type { ObligorNetReserveParams } from "./obligor-net-reserve";
export { payorAloneLesser } from "./payor-alone-lesser";
export type { PayorAloneLesserParams } from "./payor-alone-lesser";
export { payorAloneShaded } from "./payor-alone-shaded";
export type { PayorAloneShadedParams } from "./payor-alone-shaded";
export { statutoryMinimum } from "./statutory-minimum";
export type { StatutoryMinimumParams } from "./statutory-minimum";
