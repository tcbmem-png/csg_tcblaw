/**
 * New Mexico child support, NMSA 1978, § 40-4-11.1 and 8.50.108.10 NMAC: both parents' gross income on
 * one schedule. Worksheet A when one parent has the children more than 65% of the time, with a
 * self-support reserve; Worksheet B when each has them at least 35%.
 */
import { NM_SCHEDULE } from "./scale";

/** 8.50.108.10 NMAC. */
export const NM_EFFECTIVE_DATE = "2024-01-01";
export const NM_FLOOR = 1450;
export const NM_TOP = 40000;
/** § 40-4-11.1(F)(4): 35% of the year. */
export const NM_SHARED_DAYS = 128;
/** The schedule's shaded area, by children: a paying parent's income under this uses the reserve. */
export const NM_RESERVE_UNDER = [1801, 2201, 2501, 2701, 2901, 3101];
/** § 40-4-11.1(L): over this part of gross income is presumed a substantial hardship. */
export const NM_HARDSHIP = 0.4;
/** The schedule's part of income over $40,000, by children. */
const OVER = [0.054, 0.077, 0.087, 0.097, 0.107, 0.116];

const cents = (n: number) =>
  (Math.sign(n) * Math.round(Number((Math.abs(n) * 100).toPrecision(13)))) / 100;
const pos = (n: number | undefined) => Math.max(0, n ?? 0);
const count = (n: number | undefined) => Math.floor(pos(n));

/** 8.50.108.10 NMAC. The schedule stops at six children. */
export function nmBasic(monthly: number, children: number): number {
  const n = Math.min(6, count(children));
  if (n < 1) return 0;
  const income = pos(monthly);
  const row =
    income < NM_FLOOR
      ? 0
      : income < 1501
        ? 1
        : Math.floor((Math.min(income, 39999) - 1501) / 50) + 2;
  return NM_SCHEDULE[row][n - 1] + Math.max(0, income - NM_TOP) * OVER[n - 1];
}

export interface NmParent {
  gross?: number;
  /** § 40-4-11.1(C)(2)(c) to (e): alimony and support for earlier children. */
  paidToOthers?: number;
  insurance?: number;
  childCare?: number;
  /** § 40-4-11.1(K). */
  extra?: number;
}

export type NmCustody =
  /** Under 35% of the year with the other parent: Worksheet A. */
  | { kind: "basic"; with: "a" | "b" }
  /** At least 35% with each: Worksheet B. */
  | { kind: "shared"; daysWithA: number };

export interface NmInputs {
  a: NmParent;
  b: NmParent;
  children: number;
  custody: NmCustody;
}

export interface NmSide {
  income: number;
  share: number;
  costs: number;
  /** This parent's part of basic support: line 9 less costs on A, line 10 on B. */
  basic: number;
}

export interface NmOutputs {
  a: NmSide;
  b: NmSide;
  combined: number;
  /** From the schedule: on both incomes, or the paying parent's alone under the reserve. */
  schedule: number;
  worksheet: "A" | "B";
  /** 8.50.108.10(B): only the paying parent's income counts, and no added costs. */
  reserve: boolean;
  /** Worksheet B, line 8, to the whole percent. */
  daysPercentA: number;
  costs: number;
  basicPayer: "a" | "b" | null;
  basic: number;
  costsOwed: { from: "a" | "b"; amount: number } | null;
  payer: "a" | "b" | null;
  award: number;
  /** Worksheet A: the paying parent has already paid more than their share, by this much. */
  overpaid: number;
  hardship: boolean;
}

const income = (p: NmParent) => pos(pos(p.gross) - pos(p.paidToOthers));
const costsOf = (p: NmParent) => pos(p.insurance) + pos(p.childCare) + pos(p.extra);

export function calculateNm(i: NmInputs): NmOutputs {
  const incomeA = income(i.a);
  const incomeB = income(i.b);
  const combined = incomeA + incomeB;
  const children = count(i.children);
  const shareA = combined > 0 ? incomeA / combined : 0;
  const shareB = combined > 0 ? incomeB / combined : 0;
  const costsA = costsOf(i.a);
  const costsB = costsOf(i.b);
  const costs = costsA + costsB;
  const ready = combined > 0 && children > 0;

  let schedule = ready ? nmBasic(combined, children) : 0;
  let reserve = false;
  let daysPercentA = 0;
  /** Unrounded, and above zero when Parent A pays. */
  let basic = 0;
  let extra = ready ? shareA * costs - costsA : 0;
  let basicA = 0;
  let basicB = 0;

  if (ready && i.custody.kind === "shared") {
    // Worksheet B, lines 5 to 11.
    daysPercentA = Math.round((Math.min(365, pos(i.custody.daysWithA)) / 365) * 100);
    basicA = schedule * 1.5 * shareA * (1 - daysPercentA / 100);
    basicB = schedule * 1.5 * shareB * (daysPercentA / 100);
    basic = basicA - basicB;
  } else if (ready && i.custody.kind === "basic") {
    const aPays = i.custody.with === "b";
    const own = aPays ? incomeA : incomeB;
    reserve = own < NM_RESERVE_UNDER[Math.min(6, children) - 1];
    if (reserve) {
      schedule = nmBasic(own, children);
      extra = 0;
    }
    const part = reserve ? schedule : schedule * (aPays ? shareA : shareB);
    basic = aPays ? part : -part;
    basicA = aPays ? part : schedule - part;
    basicB = aPays ? schedule - part : part;
  }

  let total = basic + extra;
  let overpaid = 0;
  if (i.custody.kind === "basic") {
    // Worksheet A, line 11: the other parent's figure is the award. It does not run the other way.
    const owed = i.custody.with === "b" ? total : -total;
    if (owed < 0) {
      overpaid = cents(-owed);
      total = 0;
    }
  } else if (ready && combined < NM_FLOOR && Math.abs(total) < schedule) {
    // The court's calculator does not go under the schedule's first row.
    total = total < 0 ? -schedule : schedule;
  }
  const payer = cents(total) === 0 ? null : total > 0 ? "a" : "b";
  const award = Math.abs(cents(total));
  return {
    a: { income: incomeA, share: shareA, costs: costsA, basic: cents(basicA) },
    b: { income: incomeB, share: shareB, costs: costsB, basic: cents(basicB) },
    combined,
    schedule,
    worksheet: i.custody.kind === "shared" ? "B" : "A",
    reserve,
    daysPercentA,
    costs: reserve ? 0 : costs,
    basicPayer: cents(basic) === 0 ? null : basic > 0 ? "a" : "b",
    basic: Math.abs(cents(basic)),
    costsOwed:
      cents(extra) === 0 ? null : { from: extra > 0 ? "a" : "b", amount: Math.abs(cents(extra)) },
    payer,
    award,
    overpaid,
    hardship: payer !== null && award > (payer === "a" ? incomeA : incomeB) * NM_HARDSHIP,
  };
}
