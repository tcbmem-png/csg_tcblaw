/**
 * Indiana child support, Indiana Child Support Rules and Guidelines: both parents' weekly adjusted
 * income on one schedule, child care and insurance added, and a credit for the paying parent's nights.
 */
import { IN_SCHEDULE } from "./scale";

export const IN_EFFECTIVE_DATE = "2024-01-01";
/** Guideline 2: under this together, a court sets support case by case. */
export const IN_FLOOR = 100;
export const IN_TOP = 9200;
/** The schedule's percentages over $9,200 a week, for one to eight children. */
const OVER = [0.081, 0.114, 0.131, 0.147, 0.162, 0.176, 0.19, 0.204];
/** Guideline 3C: part of gross income off for one to eight children born or adopted later. */
export const IN_LATER = [0, 0.065, 0.097, 0.122, 0.137, 0.146, 0.155, 0.164, 0.173];
/** Guideline 6, Table PT: from this many nights a year, the total and duplicated parts. */
const NIGHTS = [
  [181, 0.682, 0.505],
  [176, 0.673, 0.5],
  [171, 0.667, 0.499],
  [166, 0.659, 0.496],
  [161, 0.651, 0.493],
  [156, 0.641, 0.488],
  [151, 0.629, 0.481],
  [146, 0.615, 0.472],
  [141, 0.597, 0.459],
  [136, 0.575, 0.442],
  [131, 0.549, 0.421],
  [126, 0.518, 0.394],
  [121, 0.481, 0.362],
  [116, 0.438, 0.324],
  [111, 0.392, 0.283],
  [106, 0.344, 0.239],
  [101, 0.297, 0.197],
  [96, 0.253, 0.158],
  [91, 0.213, 0.123],
  [86, 0.18, 0.094],
  [81, 0.152, 0.071],
  [76, 0.129, 0.053],
  [71, 0.109, 0.038],
  [66, 0.094, 0.028],
  [61, 0.081, 0.02],
  [56, 0.071, 0.014],
  [52, 0.063, 0.011],
  [0, 0, 0],
];
export const IN_MOST_NIGHTS = 183;

const cents = (n: number) =>
  (Math.sign(n) * Math.round(Number((Math.abs(n) * 100).toPrecision(13)))) / 100;
const pos = (n: number | undefined) => Math.max(0, n ?? 0);
const count = (n: number | undefined) => Math.min(8, Math.floor(pos(n)));

/** Guideline 3D: the nearest $10 row, or a percentage over the top. */
export function inBasic(weekly: number, children: number): number {
  const c = count(children);
  const row = Math.round(pos(weekly) / 10) * 10;
  if (c < 1 || row < IN_FLOOR) return 0;
  if (row > IN_TOP) return Math.round(weekly * OVER[c - 1]);
  return IN_SCHEDULE[(row - IN_FLOOR) / 10][c - 1];
}

export interface InParent {
  gross?: number;
  /** Children born or adopted after these. */
  laterChildren?: number;
  /** Court-ordered support for earlier children. */
  priorOrders?: number;
  /** Support of earlier children without an order. */
  priorDuty?: number;
  maintenance?: number;
  childCare?: number;
  insurance?: number;
}

export interface InInputs {
  a: InParent;
  b: InParent;
  children: number;
  /** The parent the children live with, or who pays the controlled expenses when nights are equal. */
  with: "a" | "b";
  /** Nights a year with the other parent: one number, or one for each child. */
  nights: number | number[];
}

export interface InOutputs {
  a: { income: number; share: number };
  b: { income: number; share: number };
  combined: number;
  /** Worksheet line 4. */
  basic: number;
  /** Lines 4A and 4B. */
  costs: number;
  /** Line 6 for the parent with fewer nights. */
  owed: number;
  /** What that parent already pays, line 7. */
  paid: number;
  /** Parenting time credit, line 7. */
  credit: number;
  /** Usually the parent with fewer nights. */
  nonCustodial: "a" | "b";
  payer: "a" | "b" | null;
  /** Line 8, weekly, in whole dollars. */
  award: number;
  underFloor: boolean;
  /** A parent's deductions are more than their income. Counted as zero here; the courts' calculator goes below zero. */
  incomeBelowZero: boolean;
}

const rawIncome = (p: InParent) =>
  pos(p.gross) * (1 - IN_LATER[count(p.laterChildren)]) -
  pos(p.priorOrders) -
  pos(p.priorDuty) -
  pos(p.maintenance);
const income = (p: InParent) => pos(rawIncome(p));

export function calculateIn(i: InInputs): InOutputs {
  const nonCustodial = i.with === "a" ? "b" : "a";
  const incomeA = income(i.a);
  const incomeB = income(i.b);
  const combined = incomeA + incomeB;
  const shareA = combined > 0 ? incomeA / combined : 0;
  const shareB = combined > 0 ? incomeB / combined : 0;
  const share = nonCustodial === "a" ? shareA : shareB;
  const own = nonCustodial === "a" ? i.a : i.b;

  const basic = inBasic(combined, i.children);
  const costs = pos(i.a.childCare) + pos(i.b.childCare) + pos(i.a.insurance) + pos(i.b.insurance);
  const nights = Array.isArray(i.nights) ? i.nights : [i.nights];
  // Guideline 6: with different nights, the credit is worked out for each child and averaged.
  const credits = nights.map((n) => {
    const [, total, duplicated] = NIGHTS.find((r) => pos(n) >= r[0])!;
    return basic * total - share * (basic * duplicated);
  });
  const credit = cents(credits.reduce((x, y) => x + y, 0) / Math.max(1, credits.length));
  const owed = (basic + costs) * share;
  const paid = pos(own.childCare) + pos(own.insurance);
  const amount = combined > 0 ? Math.round(Number((owed - paid - credit).toPrecision(13))) : 0;
  return {
    a: { income: incomeA, share: shareA },
    b: { income: incomeB, share: shareB },
    combined,
    basic,
    costs,
    owed: cents(owed),
    paid,
    credit,
    nonCustodial,
    payer: amount === 0 ? null : amount > 0 ? nonCustodial : i.with,
    award: Math.abs(amount),
    underFloor: combined > 0 && basic === 0,
    incomeBelowZero: rawIncome(i.a) < 0 || rawIncome(i.b) < 0,
  };
}
