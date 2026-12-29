import { singleFederalTax, TX_TAX } from "../tx/calc";
import { NE_SCHEDULE } from "./scale";

/**
 * Nebraska Child Support Guidelines, Neb. Ct. R. §§ 4-201 to 4-222. One table on both parents' net
 * income, split by share, with a joint custody worksheet. Rounded to the dollar at the end (§ 4-221).
 *
 * YEARLY, each January: NE_RESERVE (poverty guidelines) and NE_TAX (Form 1040N-ES). TX_TAX too.
 */
export const NE_EFFECTIVE_DATE = "2026-01-01";
/** § 4-218: what the paying parent keeps, net, a month. */
export const NE_RESERVE = 1330;
/** § 4-212: joint custody is presumed over 142 days a year, and up to the court from 109. */
export const NE_JOINT_DAYS = 142;
export const NE_MAYBE_DAYS = 109;
/** 2027, single, one personal exemption. Form 1040N-ES. */
export const NE_TAX = {
  standardDeduction: 9100,
  brackets: [
    [0, 0.0246],
    [4270, 0.0351],
    [25570, 0.0399],
  ],
  exemptionCredit: 181,
} as const;
/** § 4-203(C): what the court may add for each dollar over $20,000. */
const OVER = [0.1, 0.1, 0.1, 0.12, 0.13, 0.14];
/** § 4-214: above this gross income the child care tax credit may be taken off. */
export const NE_CARE_INCOME = [2600, 3100, 3400, 3550, 3650, 3800];

export interface NeParent {
  /** Net monthly income before the deductions below, if already known. Replaces the tax estimate. */
  net?: number;
  gross?: number;
  selfEmployed?: boolean;
  untaxed?: number;
  /** Retirement the job requires. */
  requiredRetirement?: number;
  /** Other retirement, up to 4% of gross. */
  retirement?: number;
  otherSupport?: number;
  /** The parent's own health insurance, up to 5% of gross. */
  ownInsurance?: number;
  /** The children's part of the premium. */
  insurance?: number;
  childCare?: number;
}
export interface NeInputs {
  a: NeParent;
  b: NeParent;
  children: number;
  daysA: number;
}
type Who = "a" | "b";
const other = (w: Who): Who => (w === "a" ? "b" : "a");
const pos = (n: number | undefined) => Math.max(0, n ?? 0);
const col = (children: number) => Math.min(Math.max(children, 1), 6) - 1;

export function neStateTax(annualWages: number): number {
  const taxable = Math.max(0, annualWages - NE_TAX.standardDeduction);
  const tax = NE_TAX.brackets.reduce(
    (sum, [from, rate], i) =>
      sum + Math.max(0, Math.min(taxable, NE_TAX.brackets[i + 1]?.[0] ?? Infinity) - from) * rate,
    0,
  );
  return Math.max(0, tax - NE_TAX.exemptionCredit);
}

export function neNetIncome(p: NeParent) {
  const known = p.net != null;
  const work = pos(p.gross) * 12;
  const earned = p.selfEmployed ? work * 0.9235 : work;
  const payroll =
    (Math.min(earned, TX_TAX.socialSecurityWageBase) * 0.062 + earned * 0.0145) *
    (p.selfEmployed ? 2 : 1);
  const agi = work - (p.selfEmployed ? payroll / 2 : 0);
  const taxes = known
    ? 0
    : (payroll + singleFederalTax(Math.max(0, agi - TX_TAX.standardDeduction)) + neStateTax(agi)) /
      12;
  const gross = known ? pos(p.net) : pos(p.gross) + pos(p.untaxed);
  /** The 4% and 5% limits run on gross. With only a net figure, that is the figure used. */
  const base = Math.max(gross, pos(p.gross));
  const retirement = Math.max(pos(p.requiredRetirement), Math.min(pos(p.retirement), base * 0.04));
  const own = Math.min(pos(p.ownInsurance), base * 0.05);
  const deductions = retirement + own + pos(p.otherSupport);
  return { known, gross, base, taxes, deductions, net: Math.max(0, gross - taxes - deductions) };
}

/** Table 1. The rule does not say how to read between rows; this takes the nearest. */
export function neTable(income: number, children: number): number {
  const at = Math.min(20000, Math.max(500, income));
  return NE_SCHEDULE[Math.round((at - 500) / 50)][col(children)];
}

export function calculateNe(i: NeInputs) {
  const parents = { a: neNetIncome(i.a), b: neNetIncome(i.b) };
  const combined = parents.a.net + parents.b.net;
  const share = {
    a: combined > 0 ? parents.a.net / combined : 0,
    b: combined > 0 ? parents.b.net / combined : 0,
  };
  const daysA = Math.min(365, Math.max(0, i.daysA));
  const days = { a: daysA, b: 365 - daysA };
  const least = Math.min(days.a, days.b);
  const joint = least > NE_JOINT_DAYS;
  const maybe = !joint && least >= NE_MAYBE_DAYS;
  const paid = { a: pos(i.a.insurance), b: pos(i.b.insurance) };
  const premium = paid.a + paid.b;

  function run(basic: number, shared: boolean) {
    /** Worksheet 3, or worksheet 1. */
    const owes = (w: Who) => basic * 1.5 * share[w] * (days[other(w)] / 365);
    const own = shared ? { a: owes("a"), b: owes("b") } : { a: 0, b: 0 };
    /** What A still owes toward the premium. Negative: B owes A. */
    const toward = premium * share.a - paid.a;
    const signed = own.a - own.b + toward;
    const payer: Who = shared
      ? signed === 0
        ? own.a >= own.b
          ? "a"
          : "b"
        : signed > 0
          ? "a"
          : "b"
      : days.a < days.b
        ? "a"
        : "b";
    const before = shared
      ? Math.abs(signed)
      : Math.max(0, (basic + premium) * share[payer] - paid[payer]);
    const minimum = Math.max(50, parents[payer].net * 0.1);
    const room = Math.max(0, parents[payer].net - NE_RESERVE - paid[payer]);
    const limited = before > Math.max(room, minimum) || (!shared && room < minimum);
    const support = !limited
      ? before
      : shared
        ? Math.min(before, Math.max(room, minimum))
        : Math.max(minimum, Math.min(before, room));
    return { payer, own, toward, before, minimum, room, limited, support: Math.round(support) };
  }

  const basic = neTable(combined, i.children);
  const main = run(basic, joint);

  /** § 4-214, worksheet 6. */
  const many = col(i.children) > 0;
  const care = (w: Who) => {
    const cost = pos(i[w].childCare);
    const credit =
      parents[w].base > NE_CARE_INCOME[col(i.children)]
        ? Math.min(cost * (many ? 0.2 : 0.25), many ? 100 : 62.5)
        : 0;
    return { cost, credit, net: cost - credit };
  };
  const cares = { a: care("a"), b: care("b") };
  const careTotal = cares.a.net + cares.b.net;
  const careOwed = careTotal * share[main.payer] - cares[main.payer].net;
  const careRoom = Math.max(0, main.room - cares[main.payer].net - main.support);

  const above = combined > 20000;
  return {
    parents,
    combined,
    share,
    days,
    joint,
    maybe,
    basic,
    premium,
    paid,
    ...main,
    cares,
    careTotal,
    /** The most the payer adds for care. Negative: the other parent owes the payer. */
    care: Math.round(careOwed > 0 ? Math.min(careOwed, careRoom) : careOwed),
    /** 109 to 142 days: what the joint custody worksheet would give. */
    ifJoint: maybe ? run(basic, true) : null,
    above,
    higher: above ? run(basic + (combined - 20000) * OVER[col(i.children)], joint).support : 0,
  };
}
