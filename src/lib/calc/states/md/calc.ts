/**
 * Maryland child support, Family Law §§ 12-201 to 12-204: both parents' adjusted income on one
 * schedule, split by share, with a separate formula when each parent has at least 92 overnights.
 * Rounding follows court Worksheets A and B: percents to two places, amounts to the cent.
 */
import { MD_RESERVE_ROWS, MD_SCHEDULE } from "./scale";

/** Guidelines in effect from this day; statute read December 29, 2026. */
export const MD_EFFECTIVE_DATE = "2022-07-01";
/** § 12-204(e): the schedule's first and last rows, combined, a month. */
export const MD_FLOOR = 1200;
export const MD_TOP = 30000;
/** § 12-201(o): shared custody is more than 25% of the year with each parent. */
export const MD_SHARED_NIGHTS = 92;
/** § 12-204(m)(2)(ii): fewest nights, then the part added to what that parent owes. */
const FEW_NIGHTS: [number, number][] = [
  [110, 0],
  [106, 0.02],
  [103, 0.04],
  [99, 0.06],
  [95, 0.08],
  [92, 0.1],
];

const cents = (n: number) =>
  (Math.sign(n) * Math.round(Number((Math.abs(n) * 100).toPrecision(13)))) / 100;
const pos = (n: number | undefined) => Math.max(0, n ?? 0);
const count = (n: number | undefined) => Math.floor(pos(n));

const row = (monthly: number) =>
  Math.min(MD_SCHEDULE.length - 1, Math.max(0, Math.ceil(cents(monthly - MD_FLOOR) / 50)));

/** § 12-204(c), (e): between two rows, the higher one. */
export function mdBasic(monthly: number, children: number): number {
  const n = Math.min(6, count(children));
  return n < 1 || monthly <= 0 ? 0 : MD_SCHEDULE[row(monthly)][n - 1];
}

export interface MdParent {
  income?: number;
  /** Child support ordered earlier and actually paid. */
  support?: number;
  alimonyPaid?: number;
  /** Alimony awarded in this case: added for one parent, subtracted for the other. */
  alimonyHere?: number;
  /** Children in this parent's home more than 92 nights a year, outside this case. */
  otherChildren?: number;
  childCare?: number;
  insurance?: number;
  /** Extraordinary medical, special schooling, and travel between homes. */
  extra?: number;
}

export type MdCustody =
  | { kind: "primary"; with: "a" | "b" }
  /** Overnights with Parent A; 182.5 is an equal schedule. */
  | { kind: "shared"; nightsWithA: number };

export interface MdInputs {
  a: MdParent;
  b: MdParent;
  children: number;
  custody: MdCustody;
}

export interface MdShare {
  otherChildren: number;
  adjusted: number;
  percent: number;
  /** Part of the basic amount (primary custody) or of one and a half times it (shared). */
  share: number;
  /** Costs this parent pays directly. */
  paid: number;
  /** Shared custody: owed for the nights with the other parent, with any added part. */
  owes: number;
  added: number;
  /** Primary custody: this parent's whole share, less what they pay directly (line 8). */
  line8: number;
}

export interface MdOutputs {
  a: MdShare;
  b: MdShare;
  combined: number;
  basic: number;
  costs: number;
  atReserve: boolean;
  sharedAllowed: boolean;
  /** Shared custody: the difference between the two, and what the cap leaves of it. */
  net: { from: "a" | "b"; amount: number; capped: number } | null;
  /** Shared custody: who owes the other for costs. */
  costsOwed: { from: "a" | "b"; amount: number } | null;
  payer: "a" | "b" | null;
  award: number;
  /** Worksheet A's line 9 came out below zero, so the parent with the children pays. */
  turned: boolean;
  overTop: boolean;
}

function parent(p: MdParent) {
  const income = pos(p.income);
  const others = count(p.otherChildren);
  // § 12-201(c)(2): 75% of the schedule on this parent's actual income alone.
  const otherChildren = others ? cents(mdBasic(income, others) * 0.75) : 0;
  const adjusted = pos(
    cents(income - pos(p.support) - pos(p.alimonyPaid) + (p.alimonyHere ?? 0) - otherChildren),
  );
  return { otherChildren, adjusted, paid: pos(p.childCare) + pos(p.insurance) + pos(p.extra) };
}

export function calculateMd(i: MdInputs): MdOutputs {
  const children = count(i.children);
  const pa = parent(i.a);
  const pb = parent(i.b);
  const combined = cents(pa.adjusted + pb.adjusted);
  const basic = mdBasic(combined, children);
  const costs = cents(pa.paid + pb.paid);
  const shared = i.custody.kind === "shared";
  const nightsA = i.custody.kind === "shared" ? Math.min(365, pos(i.custody.nightsWithA)) : 0;
  const nightsB = 365 - nightsA;
  const sharedAllowed = !shared || Math.min(nightsA, nightsB) >= MD_SHARED_NIGHTS;

  const split = (p: typeof pa, mine: number, theirs: number): MdShare => {
    const percent = combined > 0 ? cents((p.adjusted / combined) * 100) : 0;
    const share = cents(((shared ? basic * 1.5 : basic) * percent) / 100);
    const base = shared ? cents((share * cents((theirs / 365) * 100)) / 100) : 0;
    const part = FEW_NIGHTS.find(([from]) => mine >= from)?.[1] ?? 0;
    const added = shared ? cents(base * part) : 0;
    const line8 = cents(cents(((basic + costs) * percent) / 100) - p.paid);
    return { ...p, percent, share, added, owes: cents(base + added), line8 };
  };
  const a = split(pa, nightsA, nightsB);
  const b = split(pb, nightsB, nightsA);

  let net: MdOutputs["net"] = null;
  let costsOwed: MdOutputs["costsOwed"] = null;
  /** Above zero, Parent A pays. */
  let result = 0;
  let turned = false;
  if (combined > 0 && i.custody.kind === "primary") {
    const from = i.custody.with === "a" ? "b" : "a";
    const line9 = (from === "a" ? a : b).line8;
    turned = line9 < 0;
    result = from === "a" ? line9 : -line9;
  } else if (combined > 0 && sharedAllowed) {
    const from = a.owes > b.owes ? "a" : "b";
    const payer = from === "a" ? a : b;
    const amount = cents(Math.abs(a.owes - b.owes));
    // § 12-204(m)(5): no more than this parent would owe without shared custody. Costs are the
    // same on both sides of that comparison, so the basic amounts are compared.
    const capped = Math.min(amount, cents((basic * payer.percent) / 100));
    net = { from, amount, capped };
    const owed = cents(cents((costs * a.percent) / 100) - a.paid);
    if (owed !== 0) costsOwed = { from: owed > 0 ? "a" : "b", amount: Math.abs(owed) };
    result = cents((from === "a" ? capped : -capped) + owed);
  }

  const n = Math.min(6, children);
  return {
    a,
    b,
    combined,
    basic,
    costs,
    atReserve: basic > 0 && row(combined) <= MD_RESERVE_ROWS[n - 1],
    sharedAllowed,
    net,
    costsOwed,
    payer: result === 0 ? null : result > 0 ? "a" : "b",
    award: Math.abs(result),
    turned,
    overTop: combined > MD_TOP,
  };
}
