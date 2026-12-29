/**
 * Washington worksheet arithmetic, line by line as the WSCSS form (06/2026)
 * runs it: every line for both parents, whole dollars, shares to 3 decimals.
 *
 * Checked against the State's calculator (fortress.wa.gov/dshs/dcs/SSGen) on
 * June 16, 2026 (fixtures.json) and December 29, 2026 (worksheet-live.json).
 *
 * Line 17 is floored at $50 per child after credits, as the form says. Line 18
 * (45 percent) is informational: the form does not apply it. Line 8d (a
 * parent's other children) is computed and shown, but line 9 takes the lowest
 * of 7 and 8a to 8c; the State's calculator left line 9 alone when 8d was lower.
 */
import { lookupScheduleAmount } from "../../core/schedule";
import type { ObligorNetReserveParams } from "../../core/low-income";
import { WA_INCOME_SHARES_SPEC, WA_SCHEDULE_CONFIG } from "./spec";

const LOW_INCOME = WA_INCOME_SHARES_SPEC.lowIncome!.params as ObligorNetReserveParams;
export const WA_SELF_SUPPORT_RESERVE = LOW_INCOME.reserve;
const MIN_PER_CHILD = LOW_INCOME.presumptiveMinimumPerChild;
/** Line 8a: combined net under the economic table's first row. */
const TABLE_START = 2200;

export type Pair = [number, number];

export interface WaWorksheetInputs {
  /** Line 3, monthly net income, column 1 and column 2. */
  net: Pair;
  numChildren: number;
  /** Which column makes the transfer payment. */
  payor: 0 | 1;
  /** Line 10c, health care paid for the children. */
  healthCare?: Pair;
  /** Line 11e, day care and special expenses. */
  dayCareAndSpecial?: Pair;
  /** Line 8d, other biological or legal children of each parent. */
  otherChildren?: Pair;
}

export interface WaWorksheetResult {
  net: Pair;
  combinedNet: number;
  perChild: number;
  aboveTable: boolean;
  basic: number;
  share: Pair;
  line7: Pair;
  /** Which part of line 8 set line 9, or null. */
  limit: [WaLimit | null, WaLimit | null];
  /** Line 8d, for a parent with other children; the form does not carry it to line 9. */
  line8d: [number | null, number | null];
  line9: Pair;
  line13: number;
  line14: Pair;
  line15: Pair;
  line16: Pair;
  line17: Pair;
  /** Line 17 was raised to $50 per child after credits. */
  raisedToMinimum: [boolean, boolean];
  line18: Pair;
  line19: Pair;
  transfer: number;
}
export type WaLimit = "8a" | "8b" | "8c";

const both = <T>(f: (i: 0 | 1) => T): [T, T] => [f(0), f(1)];

export function waWorksheet(input: WaWorksheetInputs): WaWorksheetResult | null {
  const net = both((i) => Math.max(0, Math.round(input.net[i])));
  const combinedNet = net[0] + net[1];
  if (combinedNet <= 0) return null;
  const n = input.numChildren;
  const looked = lookupScheduleAmount(WA_SCHEDULE_CONFIG, combinedNet, n);
  const basic = looked.bcso;
  const first = Math.round((net[0] / combinedNet) * 1000) / 1000;
  const share: Pair = [first, Math.round((1 - first) * 1000) / 1000];
  const line7 = both((i) => Math.round(share[i] * basic));

  const minimum = MIN_PER_CHILD * n;
  const limit: WaWorksheetResult["limit"] = [null, null];
  const line9 = both((i) => {
    if (combinedNet < TABLE_START) {
      limit[i] = "8a";
      return minimum;
    }
    if (net[i] < WA_SELF_SUPPORT_RESERVE) {
      limit[i] = "8b";
      return minimum;
    }
    const room = net[i] - WA_SELF_SUPPORT_RESERVE;
    let amount = line7[i];
    if (room < amount) {
      amount = room;
      limit[i] = "8c";
    }
    return Math.max(amount, minimum);
  });

  const line8d = both((i) => {
    const others = input.otherChildren?.[i] ?? 0;
    const room = net[i] - WA_SELF_SUPPORT_RESERVE;
    return others > 0 ? Math.max(Math.round((room / (others + n)) * n), minimum) : null;
  });

  const health = input.healthCare ?? [0, 0];
  const care = input.dayCareAndSpecial ?? [0, 0];
  const line16 = both((i) => Math.round(health[i] + care[i]));
  const line13 = line16[0] + line16[1];
  const line14 = both((i) => Math.round(share[i] * line13));
  const line15 = both((i) => line9[i] + line14[i]);
  const line17 = both((i) => Math.max(line15[i] - line16[i], minimum));

  return {
    net,
    combinedNet,
    perChild: basic / n,
    aboveTable: looked.source === "above_cap",
    basic,
    share,
    line7,
    limit,
    line8d,
    line9,
    line13,
    line14,
    line15,
    line16,
    line17,
    raisedToMinimum: both((i) => line15[i] - line16[i] < minimum),
    line18: both((i) => Math.round(0.45 * net[i])),
    line19: both((i) => Math.round(0.25 * line9[i])),
    transfer: line17[input.payor],
  };
}
