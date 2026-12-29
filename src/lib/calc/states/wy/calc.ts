/**
 * Wyoming presumptive child support, Wyo. Stat. § 20-2-304: a table on both
 * parents' net income, split by share, with formulas for shared and split time.
 * Matched to the state's calculator (childsupport.wyoming.gov) on December 29,
 * 2026 (fixtures.json).
 *
 * YEARLY: WY_RESERVE each January, when HHS publishes the poverty guidelines.
 * Taxes come from TX_TAX, which also changes every January.
 */
import { singleFederalTax, TX_TAX } from "../tx/calc";

/** Repeal of § 20-2-304(b), Laws 2018, ch. 42: the last change to the section. */
export const WY_EFFECTIVE_DATE = "2018-07-01";
/** § 20-2-304(f): the 2026 poverty guideline for one person, $15,960 a year. */
export const WY_RESERVE = 1330;
/** § 20-2-304(c): both parents need more than this share of the year's nights. */
export const WY_SHARED_NIGHTS = 0.25 * 365;

/** § 20-2-304(a). Net income together: base support, and percent of the rest. */
type Row = readonly [from: number, base: number, percent: number];
export const WY_TABLES: ReadonlyArray<ReadonlyArray<Row>> = [
  [
    [1000, 230, 23.0],
    [2000, 461, 23.0],
    [3200, 737, 20.1],
    [4000, 898, 13.4],
    [4500, 965, 11.8],
    [8000, 1379, 11.1],
    [15000, 2157, 10.3],
  ],
  [
    [1000, 351, 35.1],
    [2000, 702, 33.9],
    [3200, 1108, 31.0],
    [4000, 1356, 19.6],
    [4500, 1454, 17.0],
    [8000, 2048, 16.0],
    [15000, 3171, 15.3],
  ],
  [
    [1000, 424, 42.4],
    [2000, 848, 40.4],
    [3200, 1334, 36.5],
    [4000, 1626, 22.8],
    [4500, 1740, 19.2],
    [8000, 2412, 18.4],
    [15000, 3698, 18.1],
  ],
  [
    [1000, 474, 47.4],
    [2000, 948, 45.2],
    [3200, 1490, 40.8],
    [4000, 1816, 25.5],
    [4500, 1943, 21.5],
    [8000, 2694, 20.5],
    [15000, 4130, 20.2],
  ],
  [
    [1000, 521, 52.1],
    [2000, 1042, 49.7],
    [3200, 1639, 44.8],
    [4000, 1997, 28.0],
    [4500, 2137, 23.6],
    [8000, 2964, 22.6],
    [15000, 4543, 22.2],
  ],
];

const cents = (n: number) => Math.round(n * 100 + 1e-6) / 100;
const pos = (n: number | undefined) => Math.max(0, n ?? 0);

/** § 20-2-304(a). Under $1,000 the first row's percentage applies. */
export function wyTable(combined: number, numChildren: number): number {
  if (combined <= 0 || numChildren <= 0) return 0;
  const table = WY_TABLES[Math.min(5, numChildren) - 1];
  const row = [...table].reverse().find(([from]) => combined >= from);
  if (!row) return cents((combined * table[0][2]) / 100);
  return cents(row[1] + ((combined - row[0]) * row[2]) / 100);
}

export interface WyParent {
  /** Net monthly income, already worked out. Replaces the rest. */
  net?: number;
  gross?: number;
  selfEmployed?: boolean;
  /** Income counted but not taxed. */
  untaxed?: number;
  /** § 20-2-303(a)(iii): children's health coverage, other orders, required pension. */
  deductions?: number;
}

export interface WyNet {
  known: boolean;
  gross: number;
  taxes: number;
  deductions: number;
  net: number;
}

/** § 20-2-303(a)(iii). Wyoming has no income tax of its own. */
export function wyNetIncome(p: WyParent): WyNet {
  if (p.net != null)
    return { known: true, gross: pos(p.net), taxes: 0, deductions: 0, net: pos(p.net) };
  const work = pos(p.gross) * 12;
  const earned = p.selfEmployed ? work * 0.9235 : work;
  const payroll =
    (Math.min(earned, TX_TAX.socialSecurityWageBase) * 0.062 + earned * 0.0145) *
    (p.selfEmployed ? 2 : 1);
  const taxable = Math.max(0, work - (p.selfEmployed ? payroll / 2 : 0) - TX_TAX.standardDeduction);
  const taxes = cents((payroll + singleFederalTax(taxable)) / 12);
  const gross = pos(p.gross) + pos(p.untaxed);
  const deductions = pos(p.deductions);
  return {
    known: false,
    gross,
    taxes,
    deductions,
    net: Math.max(0, cents(gross - taxes - deductions)),
  };
}

export type WyCustody =
  /** Nights a year with Parent A, out of 365. */
  | { kind: "nights"; children: number; nightsWithA: number }
  | { kind: "split"; withA: number; withB: number };

export interface WyInputs {
  a: WyParent;
  b: WyParent;
  custody: WyCustody;
}

export interface WyOutputs {
  a: WyNet;
  b: WyNet;
  method: "basic" | "shared" | "split";
  children: number;
  combined: number;
  /** Table amount for all the children, § 20-2-304(a). */
  table: number;
  /** Parent A's share of net income, 0 to 1. */
  shareA: number;
  /** What each parent would owe the other, before the smaller comes off. */
  owedByA: number;
  owedByB: number;
  payer: "a" | "b" | null;
  /** Before the self-support reserve. */
  before: number;
  /** § 20-2-304(f). The payer's net income less the reserve. */
  room: number;
  limited: boolean;
  support: number;
  /**
   * Shared time only: the payer's share of the plain table amount, when that is
   * less. The state's calculator stops there. The statute has no such stop.
   */
  basicCap: number | null;
}

export function calculateWy(i: WyInputs): WyOutputs {
  const a = wyNetIncome(i.a);
  const b = wyNetIncome(i.b);
  const combined = a.net + b.net;
  const c = i.custody;
  const children = c.kind === "split" ? c.withA + c.withB : c.children;
  const table = wyTable(combined, children);
  const shareA = combined > 0 ? a.net / combined : 0;
  const shareB = combined > 0 ? 1 - shareA : 0;

  let method: WyOutputs["method"];
  let owedByA = 0;
  let owedByB = 0;
  if (c.kind === "split") {
    method = "split";
    const each = table / Math.max(1, children);
    owedByA = cents(shareA * each * c.withB);
    owedByB = cents(shareB * each * c.withA);
  } else {
    const nightsA = Math.min(365, pos(c.nightsWithA));
    const nightsB = 365 - nightsA;
    if (Math.min(nightsA, nightsB) > WY_SHARED_NIGHTS) {
      method = "shared";
      // The state's calculator carries each share of the year to four decimals.
      const timeB = Math.round((nightsB / 365) * 10000) / 10000;
      const timeA = Math.round((nightsA / 365) * 10000) / 10000;
      owedByA = cents(table * 1.5 * shareA * timeB);
      owedByB = cents(table * 1.5 * shareB * timeA);
    } else {
      method = "basic";
      if (nightsA > nightsB) owedByB = cents(table * shareB);
      else owedByA = cents(table * shareA);
    }
  }

  const before = cents(Math.abs(owedByA - owedByB));
  const payer = before === 0 ? null : owedByA > owedByB ? "a" : "b";
  const payerNet = payer === "a" ? a.net : b.net;
  const room = Math.max(0, cents(payerNet - WY_RESERVE));
  const limited = payer !== null && room < before;
  const basic = cents(table * (payer === "a" ? shareA : shareB));
  return {
    a,
    b,
    method,
    children,
    combined,
    table,
    shareA,
    owedByA,
    owedByB,
    payer,
    before,
    room,
    limited,
    support: limited ? room : before,
    basicCap: method === "shared" && basic < Math.min(before, room) ? basic : null,
  };
}
