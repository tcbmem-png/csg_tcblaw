/**
 * Pennsylvania child support, Pa.R.Civ.P. 1910.16-1 to 1910.16-7: both parents' net income on one
 * schedule, split by share, with a low-income test, a shared custody adjustment and a formula above
 * $30,000 a month. Percents to two places and amounts to the cent, as the state's estimator does.
 */
import { TX_TAX } from "../tx/calc";
import { PA_SCHEDULE } from "./scale";

/** 55 Pa.B. 5978: the 2025 amendments. */
export const PA_EFFECTIVE_DATE = "2026-01-01";
/** Rule 1910.16-2(e)(1)(i)(B). */
export const PA_RESERVE = 1255;
export const PA_FLOOR = 1300;
export const PA_TOP = 30000;
/** Rule 1910.16-4(c)(1): 40% of 365. */
export const PA_SHARED_NIGHTS = 146;
/** Income tax, the employee's unemployment tax, and a common local rate. */
export const PA_STATE_TAX = 0.0307;
export const PA_UNEMPLOYMENT_TAX = 0.0007;
export const PA_LOCAL_TAX = 0.01;
/** Rule 1910.16-3.1(a)(2)(i): the part of income over $30,000, by children. */
const HIGH = [0.04, 0.04, 0.047, 0.053, 0.058, 0.063];
/**
 * Rule 1910.16-2(e)(1)(ii) speaks of the schedule's shaded area. The online Code does not show the
 * shading. These are the last rows, by children, where the amount is still a set part of what is
 * left over $1,255 (90% for one child to 95% for six), so the reserve and not the cost of raising
 * children sets it.
 */
export const PA_SHADED_TO = [1650, 2000, 2300, 2550, 2800, 3100];

const cents = (n: number) =>
  (Math.sign(n) * Math.round(Number((Math.abs(n) * 100).toPrecision(13)))) / 100;
const pos = (n: number | undefined) => Math.max(0, n ?? 0);
const count = (n: number | undefined) => Math.floor(pos(n));
/** Between two rows, the nearer one, as the state's estimator does. */
const near = (monthly: number) => Math.round(cents(monthly) / 50) * 50;

/** Rules 1910.16-3, -3.1(a)(2)(i) and -4(b). */
export function paBasic(monthly: number, children: number): number {
  const n = count(children);
  if (n < 1) return 0;
  if (n > 6) {
    const six = paBasic(monthly, 6);
    return cents(six + (six - paBasic(monthly, 5)) * (n - 6));
  }
  if (monthly > PA_TOP)
    return cents(PA_SCHEDULE[PA_SCHEDULE.length - 1][n - 1] + (monthly - PA_TOP) * HIGH[n - 1]);
  const row = near(monthly);
  return row < PA_FLOOR ? 0 : PA_SCHEDULE[(row - PA_FLOOR) / 50][n - 1];
}

export interface PaParent {
  /** Monthly net income, if known. Otherwise it is worked out from gross. */
  net?: number;
  gross?: number;
  selfEmployed?: boolean;
  /** Required retirement and union dues, Rule 1910.16-2(c)(1)(iii), (iv). */
  deductions?: number;
  childCare?: number;
  insurance?: number;
  extra?: number;
}

export interface PaNet {
  known: boolean;
  gross: number;
  taxes: number;
  deductions: number;
  net: number;
}

type Tax = Pick<typeof TX_TAX, "standardDeduction" | "brackets" | "socialSecurityWageBase">;

/** Rule 1910.16-2(c)(1), for a single filer with the standard deduction. */
export function paNet(p: PaParent, tax: Tax = TX_TAX): PaNet {
  if (p.net !== undefined)
    return { known: true, gross: 0, taxes: 0, deductions: 0, net: cents(pos(p.net)) };
  const gross = pos(p.gross);
  const year = gross * 12;
  const earned = p.selfEmployed ? year * 0.9235 : year;
  const base =
    (Math.min(earned, tax.socialSecurityWageBase) * 0.062 + earned * 0.0145) *
    (p.selfEmployed ? 2 : 1);
  // I.R.C. § 3101(b)(2): 0.9% more Medicare tax over $200,000.
  const payroll = base + Math.max(0, earned - 200000) * 0.009;
  const taxable = year - tax.standardDeduction - (p.selfEmployed ? base / 2 : 0);
  const federal = tax.brackets.reduce((sum, [from, rate], i) => {
    const to = tax.brackets[i + 1]?.[0] ?? Infinity;
    return sum + Math.max(0, Math.min(taxable, to) - from) * rate;
  }, 0);
  const local = PA_STATE_TAX + PA_LOCAL_TAX + (p.selfEmployed ? 0 : PA_UNEMPLOYMENT_TAX);
  const taxes = cents((payroll + federal) / 12 + gross * local);
  const deductions = pos(p.deductions);
  return { known: false, gross, taxes, deductions, net: pos(cents(gross - taxes - deductions)) };
}

export type PaCustody =
  /** Overnights with Parent A; 182.5 is an equal schedule. */
  | { kind: "nights"; nightsWithA: number }
  /** Some children with each parent, Rule 1910.16-4(d)(1). */
  | { kind: "split"; withA: number };

export interface PaInputs {
  a: PaParent;
  b: PaParent;
  children: number;
  custody: PaCustody;
}

/** One parent's basic support for the children who live with the other. */
export interface PaOwed {
  children: number;
  schedule: number;
  /** After the shared custody adjustment. */
  percent: number;
  shareOfNights: number;
  formula: number;
  /** On this parent's income alone, when it falls in the shaded area. */
  alone: number | null;
  /** At or below the reserve: a court looks at actual means first. */
  underReserve: boolean;
  amount: number;
}

export interface PaOutputs {
  a: PaNet & { percent: number };
  b: PaNet & { percent: number };
  combined: number;
  owedByA: PaOwed | null;
  owedByB: PaOwed | null;
  /** Equal nights: what the amount was before incomes were evened out. */
  beforeEven: number | null;
  basicPayer: "a" | "b" | null;
  basic: number;
  costs: number;
  costsOwed: { from: "a" | "b"; amount: number } | null;
  payer: "a" | "b" | null;
  award: number;
  overTop: boolean;
}

export function calculatePa(i: PaInputs, tax: Tax = TX_TAX): PaOutputs {
  const na = paNet(i.a, tax);
  const nb = paNet(i.b, tax);
  const combined = cents(na.net + nb.net);
  const percentA = combined > 0 ? cents((na.net / combined) * 100) : 0;
  const a = { ...na, percent: percentA };
  const b = { ...nb, percent: combined > 0 ? cents(100 - percentA) : 0 };
  const children = count(i.children);

  const owed = (p: typeof a, n: number, nights: number): PaOwed => {
    const schedule = paBasic(combined, n);
    const shareOfNights = cents((nights / 365) * 100);
    const percent =
      nights >= PA_SHARED_NIGHTS ? cents(p.percent - (shareOfNights - 30)) : p.percent;
    const formula = pos(cents((schedule * percent) / 100));
    const shaded = near(p.net) <= PA_SHADED_TO[Math.min(6, n) - 1];
    const underReserve = p.net <= PA_RESERVE;
    const alone = shaded ? (underReserve ? 0 : paBasic(p.net, n)) : null;
    const amount = alone === null ? formula : Math.min(alone, formula);
    return { children: n, schedule, percent, shareOfNights, formula, alone, underReserve, amount };
  };

  let owedByA: PaOwed | null = null;
  let owedByB: PaOwed | null = null;
  let beforeEven: number | null = null;
  /** Above zero, Parent A pays. */
  let basic = 0;
  if (combined > 0 && children > 0) {
    if (i.custody.kind === "split") {
      const withA = Math.min(children, count(i.custody.withA));
      if (withA < children) owedByA = owed(a, children - withA, 0);
      if (withA > 0) owedByB = owed(b, withA, 0);
      basic = cents((owedByA?.amount ?? 0) - (owedByB?.amount ?? 0));
    } else {
      const nightsA = Math.min(365, pos(i.custody.nightsWithA));
      const equal = Math.abs(nightsA - 182.5) < 0.6;
      // Rule 1910.16-4(c)(2)(i): with equal time, the higher income pays.
      const aPays = equal ? a.net >= b.net : nightsA < 182.5;
      const nights = equal ? 182.5 : aPays ? nightsA : 365 - nightsA;
      const o = owed(aPays ? a : b, children, nights);
      if (aPays) owedByA = o;
      else owedByB = o;
      let amount = o.amount;
      if (equal) {
        // Rule 1910.16-4(c)(2)(iv): no more than evens out the two incomes.
        const even = cents(Math.abs(a.net - b.net) / 2);
        if (amount > even) {
          beforeEven = amount;
          amount = even;
        }
      }
      basic = aPays ? amount : -amount;
    }
  }

  // Rule 1910.16-6: costs split by share, less what each parent pays.
  const paidA = pos(i.a.childCare) + pos(i.a.insurance) + pos(i.a.extra);
  const paidB = pos(i.b.childCare) + pos(i.b.insurance) + pos(i.b.extra);
  const costs = cents(paidA + paidB);
  const share = combined > 0 ? cents((costs * a.percent) / 100 - paidA) : 0;
  const total = cents(basic + share);
  return {
    a,
    b,
    combined,
    owedByA,
    owedByB,
    beforeEven,
    basicPayer: basic === 0 ? null : basic > 0 ? "a" : "b",
    basic: Math.abs(basic),
    costs,
    costsOwed: share === 0 ? null : { from: share > 0 ? "a" : "b", amount: Math.abs(share) },
    payer: total === 0 ? null : total > 0 ? "a" : "b",
    award: Math.abs(total),
    overTop: combined > PA_TOP,
  };
}
