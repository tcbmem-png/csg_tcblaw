/**
 * Ohio, R.C. Chapter 3119 and OAC 5101:12-1-17: annual incomes on the state's schedule (JFS 07767), worked line by
 * line on the sole and shared parenting worksheet (JFS 07768).
 */
import { OH_ADJUST, OH_BRACKETS, OH_RATES } from "./scale";

export const OH_EFFECTIVE_DATE = "2026-04-01";
/** Lowest and highest combined incomes on the schedule. */
export const OH_BOTTOM = 8400;
export const OH_TOP = 336000;
/** $80 a month, R.C. 3119.06. */
export const OH_MINIMUM = 960;
/** 116% of the 2023 federal poverty level for one person, R.C. 3119.021. */
export const OH_RESERVE = 14580 * 1.16;
/** Shaded area: how much of each dollar over $8,400 counts, by number of children. */
const LOW = [0.05, 0.1, 0.12, 0.13, 0.14, 0.15];
/** Seven or more children: this much of the three-child amount (JFS 07766, Table 1). */
const MORE: Record<number, number> = { 7: 1.44, 8: 1.54, 9: 1.638, 10: 1.734 };
export const OH_MOST_CHILDREN = 10;
/** Most child care that counts for one child, a year (JFS 07766, Table 2). */
export const OH_CARE = { infant: 16116, toddler: 14254, preschool: 12801, school: 8780 };
export type OhAge = keyof typeof OH_CARE;
/** Cash medical, a year for each child (JFS 07766, Table 3). */
export const OH_MEDICAL = 510.21;

export interface OhParent {
  gross?: number;
  otherChildren?: number;
  insurance?: number;
  spousalSupport?: number;
}
export interface OhCare {
  age: OhAge;
  a?: number;
  b?: number;
}
export interface OhInputs {
  a: OhParent;
  b: OhParent;
  children: number;
  /** Who pays. */
  payer: "a" | "b";
  /** A court order gives the paying parent 90 nights a year or more. */
  ninety: boolean;
  /** Benefits the children get through the paying parent, such as Social Security. */
  derivative?: number;
  care?: OhCare[];
  /** Child care tax credits, both parents together. Left out, they are worked out under current law. */
  credits?: number;
  /** Use the federal rates before 2026, as the state's calculator does. */
  oldCredits?: boolean;
}

const pos = (n: number | undefined) => Math.max(0, n ?? 0);
const cents = (n: number) => Math.round(Number((n * 100).toPrecision(13))) / 100;

/** Rebuilds the schedule row: the statute's percentages, moved by inflation, against the shaded area's lines. */
function full(income: number, children: number) {
  const x = income / OH_ADJUST;
  let i = OH_BRACKETS.length - 1;
  while (i > 0 && x <= OH_BRACKETS[i]) i--;
  const [base, rate] = OH_RATES[i][children - 1];
  return (OH_ADJUST * (base * OH_BRACKETS[i] + rate * (x - OH_BRACKETS[i]))) / 100;
}
const low = (income: number, children: number) =>
  Math.max(OH_MINIMUM + LOW[children - 1] * (income - OH_BOTTOM), 0.3 * (income - OH_RESERVE));

/** One printed row, one to six children. */
export const ohRow = (income: number, children: number) =>
  Math.round(Math.max(OH_MINIMUM, Math.min(full(income, children), low(income, children))));

/** The schedule, with the share between two rows (R.C. 3119.021, JFS 07766). */
export function ohBasic(income: number, children: number): number {
  if (children > 6) return cents(between(income, 3) * MORE[children]);
  return cents(between(income, children));
}
function between(income: number, children: number): number {
  if (income < OH_BOTTOM) return OH_MINIMUM;
  const row = OH_BOTTOM + 600 * Math.floor((income - OH_BOTTOM) / 600);
  const part = Math.round(Number((((income - row) / 600) * 1e4).toPrecision(12))) / 1e4;
  const at = ohRow(row, children);
  return at + (part ? part * (ohRow(row + 600, children) - at) : 0);
}

const LAST_SHADED = [1, 2, 3, 4, 5, 6].map((n) => {
  let last = OH_BOTTOM;
  for (let x = OH_BOTTOM; x < OH_TOP; x += 600) if (ohRow(x, n) < Math.round(full(x, n))) last = x;
  return last;
});
export const ohShaded = (income: number, children: number) =>
  income <= LAST_SHADED[(children > 6 ? 3 : children) - 1];

const upTo = (paid: number, children: number) => Math.min(paid, children > 1 ? 6000 : 3000);
/** R.C. 5747.054: all of the federal credit under $20,000, a quarter under $40,000. */
const withOhio = (federal: number, gross: number) =>
  cents(federal * (gross < 20000 ? 2 : gross < 40000 ? 1.25 : 1));

/** Child care credits under current law. 26 U.S.C. § 21(a)(2), tax years from 2026: 50%, down to 35% from $15,000 and
 * to 20% from $75,000 (one filer). Not limited here to the tax a parent owes. */
export function ohCareCredit(gross: number, paid: number, children: number): number {
  const steps = (from: number) => Math.max(0, Math.ceil((gross - from) / 2000));
  const rate = Math.max(20, Math.max(35, 50 - steps(15000)) - steps(75000));
  return withOhio((upTo(paid, children) * rate) / 100, gross);
}

/** The same credits as the state's calculator figures them, on the federal rates before 2026: 35% down to 20%. */
export function ohCareCreditOld(gross: number, paid: number, children: number): number {
  const rate = gross < 15000 ? 35 : Math.max(20, 34 - Math.floor((gross - 15000) / 2000));
  return withOhio((upTo(paid, children) * rate) / 100, gross);
}

function parent(p: OhParent, children: number) {
  const gross = pos(p.gross);
  const others = Math.min(Math.floor(pos(p.otherChildren)), OH_MOST_CHILDREN - children);
  // Line 9: the schedule at this income for all the parent's children, less the part for these ones.
  const forOthers =
    others > 0 ? cents(cents(ohBasic(gross, children + others) / (children + others)) * others) : 0;
  const income = cents(pos(gross - forOthers - pos(p.insurance) - pos(p.spousalSupport)));
  return { gross, forOthers, income };
}

export function calculateOh(i: OhInputs) {
  const n = i.children;
  const a = parent(i.a, n);
  const b = parent(i.b, n);
  const me = i.payer === "a" ? a : b;
  const combined = cents(a.income + b.income);
  const percent = combined > 0 ? cents((me.income / combined) * 100) : 0;
  const shaded = ohShaded(me.income, n);

  const alone = ohBasic(me.income, n);
  const together = ohBasic(combined, n);
  const shareOf = cents((together * percent) / 100);
  const basic = Math.max(OH_MINIMUM, Math.min(alone, shareOf));
  const nights = i.ninety ? cents(basic * 0.1) : 0;
  const derivative = pos(i.derivative);

  const care = i.care ?? [];
  const allowed = cents(
    care.reduce((t, c) => t + Math.min(OH_CARE[c.age], pos(c.a) + pos(c.b)), 0),
  );
  const paid = (k: "a" | "b") => cents(care.reduce((t, c) => t + pos(c[k]), 0));
  const credit = (k: "a" | "b") =>
    (i.oldCredits ? ohCareCreditOld : ohCareCredit)(
      pos(i[k].gross),
      paid(k),
      care.filter((c) => pos(c[k]) > 0).length,
    );
  const credits = i.credits === undefined ? cents(credit("a") + credit("b")) : pos(i.credits);
  const careShare = cents(
    (pos(allowed - credits) * (shaded ? Math.min(50, percent) : percent)) / 100,
  );
  const careAdded = cents(pos(careShare - paid(i.payer)));

  const annual = cents(pos(basic - nights - derivative + careAdded));
  const monthly = cents(annual / 12);
  const medical = cents(cents((n * OH_MEDICAL * percent) / 100) / 12);
  return {
    a,
    b,
    combined,
    percent,
    shaded,
    /** Line 18a: the schedule at the paying parent's own income. */
    alone,
    together,
    shareOf,
    basic,
    /** The paying parent's own income set the amount, not the share of both. */
    ownIncomeSets: alone < shareOf,
    nights,
    derivative,
    allowed,
    credits,
    careAdded,
    annual,
    monthly,
    medical,
    total: cents(monthly + medical),
    overTop: combined > OH_TOP,
  };
}
