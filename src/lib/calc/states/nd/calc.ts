/**
 * North Dakota child support, N.D. Admin. Code ch. 75-02-04.1: a schedule on
 * the obligor's net income. The other parent's income counts only in split or
 * equal residential responsibility.
 *
 * Compared formula by formula with the state's spreadsheet calculator on December
 * 29, 2026. Its schedule is the same, and its rounding is used here.
 *
 * YEARLY: ND_TAX. § 01(6)(a) calls for the most recent tax tables the IRS has
 * published (Publication 1040, usually late in the tax year), not next year's rates.
 */
import rows from "./schedule.rows.json";

/** The schedule's last amendment. The chapter was last amended July 1, 2023. */
export const ND_SCHEDULE_DATE = "2019-01-01";
export const ND_EFFECTIVE_DATE = "2023-07-01";
/** § 01(6)(b): state tax is this share of the federal figure. */
export const ND_STATE_TAX = 0.11;
export interface NdTax {
  year: number;
  standardDeduction: number;
  brackets: ReadonlyArray<readonly [from: number, rate: number]>;
  socialSecurityWageBase: number;
}
/** Rev. Proc. 2025-32, single filer; Publication 1040 (2026); SSA wage base for 2026. */
export const ND_TAX: NdTax = {
  year: 2026,
  standardDeduction: 16100,
  brackets: [
    [0, 0.1],
    [12400, 0.12],
    [50400, 0.22],
    [105700, 0.24],
    [201775, 0.32],
    [256225, 0.35],
    [640600, 0.37],
  ],
  socialSecurityWageBase: 184500,
};
/** The extra 0.9 percent Medicare tax starts here, I.R.C. § 3101(b)(2). */
const EXTRA_MEDICARE_FROM = 200000;
/** § 08.1: more than this many overnights a year. */
export const ND_EXTENDED_OVERNIGHTS = 100;

/** § 02(4): fifty cents and up rounds up, to the dollar. */
const dollars = (n: number) => Math.floor(n + 0.5 + 1e-9);
const cents = (n: number) => Math.floor(n * 100 + 0.5 + 1e-6) / 100;
const pos = (n: number | undefined) => Math.max(0, n ?? 0);

/** The IRS tax table for a single person: the tax at the middle of each row. */
export function ndFederalTax(taxable: number, tax: NdTax = ND_TAX): number {
  let at = taxable;
  if (taxable < 5) at = 0;
  else if (taxable < 15) at = 10;
  else if (taxable < 25) at = 20;
  else if (taxable < 3000) at = Math.floor(taxable / 25) * 25 + 12.5;
  else if (taxable < 100000) at = Math.floor(taxable / 50) * 50 + 25;
  return dollars(
    tax.brackets.reduce((sum, [from, rate], i) => {
      const to = tax.brackets[i + 1]?.[0] ?? Infinity;
      return sum + Math.max(0, Math.min(at, to) - from) * rate;
    }, 0),
  );
}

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
export function ndNetIncome(p: NdParent, tax: NdTax = ND_TAX): NdIncome {
  if (p.netOverride != null) {
    const net = pos(p.netOverride);
    return { gross: net, federalTax: 0, stateTax: 0, payrollTax: 0, deductions: 0, net };
  }
  const work = pos(p.income) * 12;
  const other = pos(p.otherIncome) * 12;
  const gross = work + other + pos(p.untaxedIncome) * 12;
  const earned = p.selfEmployed ? work * 0.9235 : work;
  const share = p.selfEmployed ? 2 : 1;
  // I.R.C. § 1402(b)(2): no self-employment tax under $400.
  const base =
    p.selfEmployed && earned < 400
      ? 0
      : (Math.min(earned, tax.socialSecurityWageBase) * 0.062 + earned * 0.0145) * share;
  const payrollTax = dollars(base + Math.max(0, earned - EXTRA_MEDICARE_FROM) * 0.009);
  const adjustment = p.selfEmployed ? dollars(base / 2) : 0;
  const federalTax = ndFederalTax(
    Math.max(0, work + other - adjustment - tax.standardDeduction),
    tax,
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
    // The rule does not say how to round the steps. This is the state's Schedule D:
    // whole nights, two decimals for the fraction, cents dropped per child.
    const each = cents(before / n);
    const fraction = cents((365 - Math.round(nights * 0.32)) / 365);
    const child = Math.floor(each * fraction * 100 + 1e-6) / 100;
    amount = dollars(primary * child + equal * each);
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
