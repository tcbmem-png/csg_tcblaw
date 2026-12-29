/**
 * North Dakota child support, N.D. Admin. Code ch. 75-02-04.1: a schedule on
 * the obligor's net income. The other parent's income counts only in split or
 * equal residential responsibility.
 *
 * YEARLY: taxes come from TX_TAX, which changes every January.
 */
import { singleFederalTax, TX_TAX } from "../tx/calc";
import rows from "./schedule.rows.json";

/** The schedule's last amendment. The chapter was last amended July 1, 2023. */
export const ND_SCHEDULE_DATE = "2019-01-01";
export const ND_EFFECTIVE_DATE = "2023-07-01";
/** § 01(6)(b): state tax is this share of the federal figure. */
export const ND_STATE_TAX = 0.11;
/** § 08.1: more than this many overnights a year. */
export const ND_EXTENDED_OVERNIGHTS = 100;

/** § 02(4): fifty cents and up rounds up, to the dollar. */
const dollars = (n: number) => Math.floor(n + 0.5 + 1e-9);
const pos = (n: number | undefined) => Math.max(0, n ?? 0);

/** § 02(5): fifty dollars and up rounds up, to the hundred. */
export const ndRoundIncome = (net: number) => Math.floor((net + 50 + 1e-9) / 100) * 100;

/** § 10. Rows run from $800 or less to $25,000 or more, by $100. */
export function ndSchedule(net: number, numChildren: number): number {
  if (numChildren <= 0) return 0;
  const row = Math.min(rows.length - 1, Math.max(0, (ndRoundIncome(net) - 800) / 100));
  return rows[row][Math.min(6, numChildren) - 1];
}

export interface NdParent {
  /** Monthly wages, or net self-employment income under § 05. */
  income?: number;
  selfEmployed?: boolean;
  /** Taxed, but with no Social Security or Medicare tax on it. */
  otherIncome?: number;
  /** Counted as income, not taxed. */
  untaxedIncome?: number;
  /** The insured children's share of the premium, § 01(6)(d). */
  insurance?: number;
  /** § 01(6)(e)-(i), monthly. */
  otherDeductions?: number;
  /** Net monthly income already worked out. Replaces everything above. */
  netOverride?: number;
  /** Children living with this parent who are not the other parent's, § 06. */
  childrenAtHome?: number;
  /** Children owed support in each other family, § 06.1. */
  otherOrders?: number[];
  /** Overnights a year with the children who live mostly with the other parent. */
  overnights?: number;
}

export interface NdIncome {
  gross: number;
  federalTax: number;
  stateTax: number;
  payrollTax: number;
  deductions: number;
  net: number;
}

/** § 01(6), worked by the year and divided by 12, § 02(6). */
export function ndNetIncome(p: NdParent): NdIncome {
  if (p.netOverride != null) {
    const net = pos(p.netOverride);
    return { gross: net, federalTax: 0, stateTax: 0, payrollTax: 0, deductions: 0, net };
  }
  const work = pos(p.income) * 12;
  const other = pos(p.otherIncome) * 12;
  const gross = work + other + pos(p.untaxedIncome) * 12;
  const earned = p.selfEmployed ? work * 0.9235 : work;
  const share = p.selfEmployed ? 2 : 1;
  const payrollTax = dollars(
    Math.min(earned, TX_TAX.socialSecurityWageBase) * 0.062 * share + earned * 0.0145 * share,
  );
  const adjustment = p.selfEmployed ? payrollTax / 2 : 0;
  const federalTax = dollars(
    singleFederalTax(Math.max(0, work + other - adjustment - TX_TAX.standardDeduction)),
  );
  const stateTax = dollars(federalTax * ND_STATE_TAX);
  const deductions = (pos(p.insurance) + pos(p.otherDeductions)) * 12;
  const net = Math.max(0, dollars((gross - federalTax - stateTax - payrollTax - deductions) / 12));
  return {
    gross: gross / 12,
    federalTax: federalTax / 12,
    stateTax: stateTax / 12,
    payrollTax: payrollTax / 12,
    deductions: deductions / 12,
    net,
  };
}

export interface NdObligation {
  numChildren: number;
  income: NdIncome;
  /** From the schedule, before other families, § 06.1(3). */
  schedule: number;
  /** § 06.1, when there are other children. */
  otherFamilies: { reduction: number; netAfter: number; second: number } | null;
  /** § 08.1(2)(a), the amount before any parenting-time adjustment. */
  before: number;
  extended: boolean;
  amount: number;
}

/**
 * One parent's obligation for `primary` children who live mostly with the other
 * parent and `equal` children who live equally with both, § 08.2(2).
 */
export function ndObligation(p: NdParent, primary: number, equal: number): NdObligation {
  const income = ndNetIncome(p);
  const n = primary + equal;
  const schedule = ndSchedule(income.net, n);
  const others = (p.otherOrders ?? []).filter((c) => c > 0);
  const reduction =
    ndSchedule(income.net, pos(p.childrenAtHome)) +
    others.reduce((sum, c) => sum + ndSchedule(income.net, c), 0);
  let before = schedule;
  let otherFamilies: NdObligation["otherFamilies"] = null;
  if (n > 0 && (pos(p.childrenAtHome) > 0 || others.length > 0)) {
    const netAfter = Math.max(0, income.net - reduction);
    // § 06.1(4)(c): never less than a dollar.
    const second = Math.max(1, ndSchedule(netAfter, n));
    before = dollars((schedule + second) / 2);
    otherFamilies = { reduction, netAfter, second };
  }
  const nights = Math.min(365, pos(p.overnights));
  // § 08.1(3): not for children in equal residential responsibility.
  const extended = primary > 0 && nights > ND_EXTENDED_OVERNIGHTS;
  let amount = before;
  if (extended) {
    const each = dollars(before / n);
    amount = primary * dollars((each * (365 - nights * 0.32)) / 365) + equal * each;
  }
  return { numChildren: n, income, schedule, otherFamilies, before, extended, amount };
}

export interface NdInputs {
  a: NdParent;
  b: NdParent;
  withA: number;
  withB: number;
  equal: number;
}

export interface NdOutputs {
  /** Null when that parent has no children to pay for. */
  a: NdObligation | null;
  b: NdObligation | null;
  /** Above zero, Parent A pays. §§ 03, 08.2. */
  netFromA: number;
}

export function calculateNd(i: NdInputs): NdOutputs {
  const a = i.withB + i.equal > 0 ? ndObligation(i.a, i.withB, i.equal) : null;
  const b = i.withA + i.equal > 0 ? ndObligation(i.b, i.withA, i.equal) : null;
  return { a, b, netFromA: (a?.amount ?? 0) - (b?.amount ?? 0) };
}
