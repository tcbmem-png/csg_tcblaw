/**
 * Utah child support, Utah Code Title 81, Chapter 6: both parents' adjusted income on one
 * table, a low income table, and separate worksheets for sole, joint and split custody.
 * Rounding follows the state's worksheets: percents to the tenth, awards to the dollar.
 */
import { UT_BASE, UT_LOW, type UtRow } from "./scale";

/** Tables for orders on or after January 1, 2023; read December 29, 2026. */
export const UT_EFFECTIVE_DATE = "2023-01-01";
/** § 81-6-205: the least a parent without custody pays. */
export const UT_MINIMUM = 30;
/** § 81-6-304: the table stops here, combined, a month. */
export const UT_TOP = 100000;
/** § 81-6-305: the low income table stops here, one parent, a month. */
export const UT_LOW_TOP = 2450;
/** § 81-6-206: joint physical custody is at least this many overnights with each parent. */
export const UT_JOINT_NIGHTS = 111;
/** § 81-6-306, for orders from January 1, 2027. Lowest combined income, then the award by age. */
const UT_CARE = [
  { from: 0, amounts: [225, 263, 263, 204] },
  { from: 4753, amounts: [325, 313, 300, 300] },
  { from: 6912, amounts: [410, 338, 338, 305] },
  { from: 10141, amounts: [420, 345, 345, 325] },
  { from: 15000, amounts: [450, 375, 375, 363] },
];

const cents = (n: number) => Math.round(n * 100 + 1e-6) / 100;
const dollars = (n: number) => Math.floor(n + 0.5 + 1e-9);
const tenth = (n: number) => Math.round(n * 1000 + 1e-9) / 10;
const pos = (n: number | undefined) => Math.max(0, n ?? 0);

function find(table: UtRow[], monthly: number, children: number): number | null {
  const n = Math.min(6, Math.floor(children));
  if (n < 1) return null;
  const income = dollars(pos(monthly));
  let row: UtRow | undefined;
  for (const r of table) {
    if (r.from > income) break;
    row = r;
  }
  return row?.amounts[n - 1] ?? null;
}

/** § 81-6-304; zero where the table is blank (§ 81-6-204). */
export const utBase = (combined: number, children: number) =>
  find(UT_BASE, combined, children) ?? 0;
/** § 81-6-305; null above the table or where it is blank. */
export const utLow = (income: number, children: number) =>
  dollars(income) > UT_LOW_TOP ? null : find(UT_LOW, income, children);

/** Children counted by age: under 2, 2 to 3, 4 to 5, 6 to 12. */
export type UtAges = [number, number, number, number];

/** § 81-6-306: the minimal child care award. */
export function utCare(combined: number, ages: UtAges): number {
  const income = dollars(pos(combined));
  const row = [...UT_CARE].reverse().find((r) => r.from <= income) ?? UT_CARE[0];
  return ages.reduce((sum, count, i) => sum + Math.floor(pos(count)) * row.amounts[i], 0);
}

interface UtEarner {
  gross?: number;
  /** Alimony ordered earlier and actually paid. */
  alimony?: number;
  /** Child support ordered earlier, for children not in this case. */
  support?: number;
}

export interface UtParent extends UtEarner {
  /** Children of this parent and a current spouse, in this parent's home. */
  otherChildren?: number;
  spouse?: UtEarner;
  /** The children's share of the health premium this parent pays. */
  premium?: number;
  /** Work-related child care this parent pays. */
  childCare?: number;
}

export type UtCustody =
  | { kind: "sole"; with: "a" | "b" }
  /** Overnights with Parent A; 182.5 is an equal schedule. */
  | { kind: "joint"; nightsWithA: number }
  | { kind: "split"; withA: number };

export interface UtInputs {
  a: UtParent;
  b: UtParent;
  children: number;
  custody: UtCustody;
  /** Present for orders entered or modified from January 1, 2027, when care is expected. */
  careAges?: UtAges;
}

export interface UtShare {
  otherChildren: number;
  adjusted: number;
  percent: number;
  share: number;
  /** What this parent would pay without custody. */
  sole: number;
  usedLow: boolean;
  atMinimum: boolean;
}

export interface UtOutputs {
  a: UtShare;
  b: UtShare;
  combined: number;
  base: number;
  payer: "a" | "b" | null;
  award: number;
  /** Joint custody only: the parent with fewer nights, and what those nights take off. */
  fewer: { who: "a" | "b"; nights: number; first: number; second: number } | null;
  /** Split custody only: what each parent owes for the children with the other. */
  split: { a: number; b: number } | null;
  /** False when a joint schedule leaves one parent under 111 nights. */
  jointAllowed: boolean;
  care: number;
  careBarred: boolean;
  total: number;
  /** Premiums and actual child care, split in half: who owes the other, apart from the award. */
  shared: { from: "a" | "b" | null; amount: number };
  overTop: boolean;
}

const after = (p: UtEarner) => pos(dollars(pos(p.gross)) - pos(p.alimony) - pos(p.support));

function soleAward(share: number, base: number, adjusted: number, children: number) {
  const low = utLow(adjusted, children);
  const usedLow = low !== null && (base === 0 || low < share);
  const award = dollars(usedLow ? low : share);
  return { sole: Math.max(UT_MINIMUM, award), usedLow, atMinimum: award < UT_MINIMUM };
}

/** § 81-6-202(7): this parent's share for children at home with a current spouse. */
function otherChildrenCredit(p: UtParent): number {
  const n = Math.floor(pos(p.otherChildren));
  if (!n) return 0;
  const mine = after(p);
  const combined = mine + after(p.spouse ?? {});
  if (combined <= 0) return 0;
  const base = utBase(combined, n);
  return soleAward(cents((base * tenth(mine / combined)) / 100), base, mine, n).sole;
}

export function calculateUt(i: UtInputs): UtOutputs {
  const children = Math.floor(pos(i.children));
  const otherA = otherChildrenCredit(i.a);
  const otherB = otherChildrenCredit(i.b);
  const adjA = cents(pos(after(i.a) - otherA));
  const adjB = cents(pos(after(i.b) - otherB));
  const combined = cents(adjA + adjB);
  const base = utBase(combined, children);
  const percentA = combined > 0 ? tenth(adjA / combined) : 0;
  const percentB = combined > 0 ? Math.round((100 - percentA) * 10) / 10 : 0;
  const part = (otherChildren: number, adjusted: number, percent: number): UtShare => {
    const share = cents((base * percent) / 100);
    return {
      otherChildren,
      adjusted,
      percent,
      share,
      ...soleAward(share, base, adjusted, children),
    };
  };
  const a = part(otherA, adjA, percentA);
  const b = part(otherB, adjB, percentB);

  let payer: UtOutputs["payer"] = null;
  let award = 0;
  let fewer: UtOutputs["fewer"] = null;
  let split: UtOutputs["split"] = null;
  let jointAllowed = true;
  let low = false;
  const c = i.custody;
  const live = children > 0 && combined > 0;

  if (c.kind === "sole") {
    if (live) {
      payer = c.with === "a" ? "b" : "a";
      const p = payer === "a" ? a : b;
      award = p.sole;
      low = p.usedLow;
    }
  } else if (c.kind === "joint") {
    let nightsA = Math.min(365, pos(c.nightsWithA));
    // § 81-6-206: with equal time, the parent who earns less is counted at 183 nights.
    if (nightsA === 182.5) nightsA = adjA > adjB ? 182 : 183;
    const nightsB = 365 - nightsA;
    jointAllowed = Math.min(nightsA, nightsB) >= UT_JOINT_NIGHTS;
    if (jointAllowed && live) {
      const who = nightsA < nightsB ? "a" : "b";
      const nights = Math.min(nightsA, nightsB);
      const first = cents(base * 0.0027 * (Math.min(130, nights) - 110));
      const second = cents(base * 0.0084 * Math.max(0, nights - 130));
      fewer = { who, nights, first, second };
      const net = cents((who === "a" ? a : b).share - first - second);
      award = dollars(Math.abs(net));
      if (award > 0) payer = net > 0 ? who : who === "a" ? "b" : "a";
    }
  } else if (live) {
    const withA = Math.min(children, Math.floor(pos(c.withA)));
    const partA = tenth(withA / children);
    const owesA = cents((a.share * (100 - partA)) / 100);
    const owesB = cents((b.share * partA) / 100);
    split = { a: owesA, b: owesB };
    award = dollars(Math.abs(owesA - owesB));
    if (award > 0) payer = owesA > owesB ? "a" : "b";
  }

  // § 81-6-209(1)(b): no minimal child care award on top of the low income table.
  const wanted = payer && i.careAges ? utCare(combined, i.careAges) : 0;
  const care = low ? 0 : wanted;

  const paidA = pos(i.a.premium) + pos(i.a.childCare);
  const paidB = pos(i.b.premium) + pos(i.b.childCare);
  return {
    a,
    b,
    combined,
    base,
    payer,
    award,
    fewer,
    split,
    jointAllowed,
    care,
    careBarred: low && wanted > 0,
    total: award + care,
    shared: {
      from: paidA === paidB ? null : paidA > paidB ? "b" : "a",
      amount: cents(Math.abs(paidA - paidB) / 2),
    },
    overTop: combined > UT_TOP,
  };
}
