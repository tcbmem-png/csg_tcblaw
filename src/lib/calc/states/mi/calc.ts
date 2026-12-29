/**
 * 2025 Michigan Child Support Formula (MCSF) and its 2025 supplement, effective January 1, 2025.
 *
 * Checked against the state's MiChildSupport Calculator (pcal.state.mi.us) on December 29, 2026: fixtures.json.
 * Its few differences from the manual are behind `asState`.
 *
 * YEARLY: federal taxes come from TX_TAX and IA_FEDERAL, and MI_TAX here. All change each January. So can the supplement.
 */
import { TX_TAX } from "../tx/calc";
import { IA_FEDERAL } from "../ia/calc";
import { MI_BASE, MI_LEVELS, MI_MARGINAL, MI_PERCENT } from "./scale";

const pos = (n: number | undefined) => Math.max(0, n ?? 0);
const round = (n: number, by = 1) => Math.round(Number((n * by).toPrecision(13))) / by;
const cents = (n: number) => round(n, 100);

export const MI_EFFECTIVE_DATE = "2025-01-01";
/** Low Income Threshold, a month (supplement). */
export const MI_THRESHOLD = 1255;
/** 3.05(A)(2)(a): below 133% of the poverty level (2026: $15,960 a year for one person, changes each January), a parent
 * does not contribute to health insurance. The state's calculator leaves it out at $1,768.09 of net income and counts it at
 * $1,775.89, and tests net income before any part is set aside for other children. */
export const MI_COVERAGE_FLOOR = cents((15960 / 12) * 1.33);
/** 3.02(D), by number of children. */
export const MI_TRANSITION = [0.5, 0.55, 0.6, 0.65, 0.7];
/** 2.08(B), by number of other children. */
export const MI_OTHER_CHILDREN = [1, 0.83, 0.75, 0.68, 0.64, 0.6];
/** Ordinary medical expenses, a year for each child, up to five. */
export const MI_MEDICAL = 200;
/** Michigan's 2027 rate and exemption (Department of Treasury), and the 2027 child tax credit (Rev. Proc. 2026-35). */
export const MI_TAX = { rate: 0.0425, exemption: 6100, childCredit: 2300 };
/** The state's calculator still uses the 2026 exemption for 2027. */
const STATE_EXEMPTION = 5900;

export type MiStatus = "single" | "hoh" | "joint" | "separate";

export interface MiParent {
  /** Wages a month, before tax. */
  gross?: number;
  /** Income with no tax on it, a month. */
  untaxed?: number;
  status?: MiStatus;
  /** Children claimed on this parent's taxes. */
  claimed?: number;
  /** Taxes a month, if known. Left out, they are estimated (2.07(B)). */
  taxes?: number;
  /** City income tax a month. */
  cityTax?: number;
  /** Union dues, required retirement, the parent's own health coverage and other 2.07 deductions. */
  deductions?: number;
  otherChildren?: number;
  /** The part of a health premium that covers those other children. */
  otherInsurance?: number;
  /** The part of a health premium that covers the children in this case. */
  insurance?: number;
  /** Work-related child care this parent pays for these children, a month, before any tax credit. */
  childCare?: number;
}

export interface MiInputs {
  a: MiParent;
  b: MiParent;
  children: number;
  /** Overnights a year with Parent A. The rest are with Parent B. */
  nightsA: number;
  /** Leave ordinary medical expenses out (3.04(B)(3)). */
  noMedical?: boolean;
  /** Social Security or other benefits the children get on the paying parent's record (3.07). */
  benefits?: number;
  /** Follow the state's calculator where it differs from the manual. */
  asState?: boolean;
}

/** Halves round away from zero either way. */
const dollars = (n: number) => Math.sign(n) * round(Math.abs(n));
const col = (children: number) => Math.min(Math.max(children, 1), 5) - 1;

/** 3.02(B): the family's amount, before it is split. */
export function miTable(income: number, children: number): number {
  const c = col(children);
  if (income < MI_LEVELS[0]) return (income * MI_PERCENT[c][0]) / 100;
  let i = MI_LEVELS.length - 1;
  while (income < MI_LEVELS[i]) i--;
  return MI_BASE[c][i] + (MI_MARGINAL[c][i] / 100) * (income - MI_LEVELS[i]);
}

function bracketTax(taxable: number, brackets: ReadonlyArray<readonly [number, number]>) {
  let tax = 0;
  brackets.forEach(([from, rate], i) => {
    const to = brackets[i + 1]?.[0] ?? Infinity;
    if (taxable > from) tax += (Math.min(taxable, to) - from) * rate;
  });
  return tax;
}

/** Estimated taxes a month on wages. */
export function miTaxes(p: MiParent, asState = false, careCredit = 0) {
  const status = p.status ?? "single";
  const year = pos(p.gross) * 12;
  const claimed = Math.trunc(pos(p.claimed));
  const joint = status === "joint";
  const single = { deduction: TX_TAX.standardDeduction, brackets: TX_TAX.brackets };
  const table =
    status === "hoh" ? IA_FEDERAL.hoh : status === "separate" ? IA_FEDERAL.separate : single;
  // A joint return is taxed as two single halves, except at the very top (Rev. Proc. 2026-35, Table 1).
  const income = joint
    ? 2 * bracketTax(Math.max(0, year / 2 - single.deduction), IA_FEDERAL.separate.brackets)
    : bracketTax(Math.max(0, year - table.deduction), table.brackets);
  // 26 U.S.C. § 24(b): $50 less for each $1,000 over the limit.
  const over = asState ? 0 : Math.ceil(Math.max(0, year - (joint ? 400000 : 200000)) / 1000) * 50;
  const credit = Math.max(0, claimed * MI_TAX.childCredit - over);
  const extraFrom = joint ? 250000 : status === "separate" ? 125000 : 200000;
  const payroll =
    Math.min(year, TX_TAX.socialSecurityWageBase) * 0.062 +
    year * 0.0145 +
    Math.max(0, year - extraFrom) * 0.009;
  const people = 1 + (joint ? 1 : 0) + claimed;
  const exemption = asState ? STATE_EXEMPTION : MI_TAX.exemption;
  return {
    federal: Math.max(0, cents(cents(income / 12) - cents(credit / 12) - careCredit)),
    state: cents((Math.max(0, year - people * exemption) * MI_TAX.rate) / 12),
    payroll: cents(payroll / 12),
    /** Federal income tax for the year before credits, which limits the child care credit. */
    beforeCredits: income,
  };
}

/** 26 U.S.C. § 21, tax years from 2026: 50%, down to 35% from $15,000 and to 20% from $75,000 ($150,000 joint). */
export function miCareCredit(
  p: MiParent,
  children: number,
  beforeCredits: number,
  asState = false,
): number {
  const year = pos(p.gross) * 12;
  // The state's calculator lowers a joint filer's rate from $75,000, not $150,000.
  const joint = p.status === "joint" && !asState;
  if (p.status === "separate") return 0;
  const down = (from: number, step: number) => Math.max(0, Math.ceil((year - from) / step));
  const rate = Math.max(
    20,
    Math.max(35, 50 - down(15000, 2000)) - down(joint ? 150000 : 75000, joint ? 4000 : 2000),
  );
  const cost = Math.min(pos(p.childCare) * 12, children > 1 ? 6000 : 3000);
  return Math.min((cost * rate) / 100, beforeCredits);
}

function net(p: MiParent, asState: boolean, children: number, custodial: boolean) {
  // The credit is for the parent the children live with more (26 U.S.C. § 21(e)(5)).
  const credit = custodial
    ? cents(miCareCredit(p, children, miTaxes(p, asState).beforeCredits, asState) / 12)
    : 0;
  const t = miTaxes(p, asState, credit);
  const figured = cents(t.federal + t.state + t.payroll);
  const taxes = cents((p.taxes === undefined ? figured : pos(p.taxes)) + pos(p.cityTax));
  const before = Math.max(
    0,
    cents(pos(p.gross) + pos(p.untaxed) - taxes - pos(p.deductions) - pos(p.otherInsurance)),
  );
  const multiplier = MI_OTHER_CHILDREN[Math.min(Math.trunc(pos(p.otherChildren)), 5)];
  return { ...t, credit, figured, taxes, before, multiplier, net: cents(before * multiplier) };
}

export type MiMethod = "general" | "transition" | "low";

/** 3.02: one parent's base support. */
function base(income: number, family: number, share: number, children: number) {
  if (income <= MI_THRESHOLD) return { method: "low" as MiMethod, amount: round(income * 0.1) };
  const general = round(miTable(family, children) * share);
  const transition = round(
    MI_THRESHOLD * 0.1 + (income - MI_THRESHOLD) * MI_TRANSITION[col(children)],
  );
  return transition < general
    ? { method: "transition" as MiMethod, amount: transition }
    : { method: "general" as MiMethod, amount: general };
}

export function calculateMi(i: MiInputs) {
  const asState = i.asState ?? false;
  const n = i.children;
  const nightsA = Math.min(365, pos(i.nightsA));
  const a = net(i.a, asState, n, nightsA > 182.5);
  const b = net(i.b, asState, n, nightsA <= 182.5);
  const together = cents(a.net + b.net);
  const shareA = together > 0 ? round(a.net / together, 10000) : 0.5;
  const share = { a: shareA, b: round(1 - shareA, 10000) };
  // 3.02(B)(1), 2.09(B): a parent at or under the threshold is left out of the family's income.
  const family = cents((a.net > MI_THRESHOLD ? a.net : 0) + (b.net > MI_THRESHOLD ? b.net : 0));
  const only = (own: number, s: number) => (own === family ? 1 : s);

  const wa = nightsA ** 2.5;
  const wb = (365 - nightsA) ** 2.5;
  /** Base support for this many of the children, and the offset for time. Below zero, Parent A pays. */
  const support = (children: number) => {
    const baseA = base(a.net, family, only(a.net, share.a), children);
    const baseB = base(b.net, family, only(b.net, share.b), children);
    return {
      a: baseA,
      b: baseB,
      offset: dollars((wa * baseB.amount - wb * baseA.amount) / (wa + wb)),
    };
  };
  const main = support(i.children);

  // The state's calculator splits medical and child care by whole percents.
  const whole = asState
    ? { a: round(share.a, 100), b: round(1 - round(share.a, 100), 100) }
    : share;
  const credit = { a: a.credit, b: b.credit };
  const careCost = {
    a: Math.max(0, cents(pos(i.a.childCare) - credit.a)),
    b: Math.max(0, cents(pos(i.b.childCare) - credit.b)),
  };

  // It also rounds each child's premium to the dollar first.
  const premium = (p: MiParent) => (asState ? round(pos(p.insurance) / n) * n : pos(p.insurance));
  const by = asState ? 1 : 100;

  const finish = (payer: "a" | "b") => {
    const other = payer === "a" ? "b" : "a";
    const amount = Math.abs(main.offset);
    const part = (whose: MiParent, who: "a" | "b") =>
      (who === "a" ? a : b).before < MI_COVERAGE_FLOOR ? 0 : round(premium(whose) * whole[who], by);
    const insurance = cents(part(i[other], payer) - part(i[payer], other));
    const care = asState
      ? n *
        (round((careCost[other] / n) * whole[payer]) - round((careCost[payer] / n) * whole[other]))
      : cents(careCost[other] * whole[payer] - careCost[payer] * whole[other]);
    const medical = i.noMedical
      ? 0
      : asState
        ? round(((Math.min(n, 5) * MI_MEDICAL) / 12) * whole[payer])
        : cents(((Math.min(n, 5) * MI_MEDICAL) / 12) * whole[payer]);
    return { insurance, care, medical, sum: amount + insurance + care + medical };
  };
  const payer = main.offset > 0 ? "b" : main.offset < 0 ? "a" : nightsA > 182.5 ? "b" : "a";
  const parts = finish(payer);
  const benefits = pos(i.benefits);
  // Health insurance or child care the paying parent already covers can turn the total around.
  const turned = parts.sum < 0;
  const credited = turned ? 0 : Math.min(benefits, parts.sum);
  const total = round(Math.abs(parts.sum) - credited);

  return {
    parents: { a, b },
    together,
    family,
    share,
    base: main,
    credit,
    careCost,
    /** Who pays base support. The lines below are counted from this side. */
    basePayer: payer as "a" | "b",
    /** Who pays in the end. */
    payer: (turned ? (payer === "a" ? "b" : "a") : payer) as "a" | "b",
    baseAfterTime: Math.abs(main.offset),
    ...parts,
    benefits: credited,
    total,
    /** 1.02(C): base support after the time offset, for every smaller number of children. */
    tiers: Array.from({ length: Math.min(n, 5) }, (_, k) => k + 1).map((children) => {
      const { offset } = support(children);
      return { children, payer: (offset > 0 ? "b" : "a") as "a" | "b", amount: Math.abs(offset) };
    }),
  };
}
