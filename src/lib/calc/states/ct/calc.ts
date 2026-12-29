import { singleFederalTax, TX_TAX } from "../tx/calc";
import { CT_SCHEDULE } from "./scale";

/**
 * Connecticut Child Support and Arrearage Guidelines, Regs., Conn. State Agencies §§ 46b-215a-1 to
 * 46b-215a-6, effective August 1, 2026. Weekly amounts, following worksheet CCSG-1 line by line.
 *
 * YEARLY: CT_TAX each January (Form CT-1040ES). TX_TAX too.
 */
export const CT_EFFECTIVE_DATE = "2026-08-01";
export const CT_LOW = 150;
export const CT_TOP = 6000;
/** § 46b-215a-2c(e): the darker shaded area runs through this income, for 1 to 6 children. */
export const CT_SHADED = [470, 550, 610, 680, 750, 830] as const;
/** The percentages printed at $6,000. They set the most the guidelines presume above it. */
export const CT_TOP_PERCENT = [12.61, 18.27, 20.97, 23.42, 25.77, 28.01] as const;

/** 2027, single. Form CT-1040ES (Rev. 01/27), Tables A to E. The 2026 figures are the same. */
export const CT_TAX = {
  exemption: 15000,
  exemptionEnds: 30000,
  brackets: [
    [0, 0.02],
    [10000, 0.045],
    [50000, 0.055],
    [100000, 0.06],
    [200000, 0.065],
    [250000, 0.069],
    [500000, 0.0699],
  ],
  /** Table E: the credit from each income. */
  credits: [
    [15000, 0.75],
    [18800, 0.7],
    [19300, 0.65],
    [19800, 0.6],
    [20300, 0.55],
    [20800, 0.5],
    [21300, 0.45],
    [21800, 0.4],
    [22300, 0.35],
    [25000, 0.3],
    [25500, 0.25],
    [26000, 0.2],
    [26500, 0.15],
    [31300, 0.14],
    [31800, 0.13],
    [32300, 0.12],
    [32800, 0.11],
    [33300, 0.1],
    [60000, 0.09],
    [60500, 0.08],
    [61000, 0.07],
    [61500, 0.06],
    [62000, 0.05],
    [62500, 0.04],
    [63000, 0.03],
    [63500, 0.02],
    [64000, 0.01],
    [64500, 0],
  ],
  /** Paid family and medical leave, up to the Social Security limit. */
  paidLeave: 0.005,
} as const;

export interface CtParent {
  gross?: number;
  /** Net weekly income (line 14), if already known. Replaces the estimate. */
  net?: number;
  selfEmployed?: boolean;
  /** Income without income tax or payroll tax on it. */
  untaxed?: number;
  /** Health premiums for the parent and all legal dependents. */
  premiums?: number;
  /** Union dues, required uniforms and tools, court-ordered life and disability insurance. */
  otherDeductions?: number;
  /** Alimony and support by order for people outside this case. */
  otherOrders?: number;
  /** The parent's other children who live with them (§ 46b-215a-2c(d)). */
  otherChildren?: number;
  /** Social Security paid for the children on this parent's record. */
  childBenefit?: number;
  childCare?: number;
}
export interface CtInputs {
  a: CtParent;
  b: CtParent;
  children: number;
  home: "a" | "b" | "shared";
}
type Who = "a" | "b";
const other = (w: Who): Who => (w === "a" ? "b" : "a");
const pos = (n: number | undefined) => Math.max(0, n ?? 0);
const col = (children: number) => Math.min(Math.max(children, 1), 6) - 1;
const whole = (n: number) => Math.floor(n + 0.5 + 1e-9);
const tens = (n: number) => whole(n / 10) * 10;

/** Table D, single. */
function recapture(agi: number): number {
  const over = (from: number, each: number, most: number) =>
    agi <= from ? 0 : Math.min(most, Math.ceil((agi - from) / 5000) * each);
  return over(105000, 25, 250) + over(200000, 90, 2700) + over(500000, 50, 450);
}

export function ctStateTax(agi: number): number {
  const lost =
    agi <= CT_TAX.exemptionEnds ? 0 : Math.ceil((agi - CT_TAX.exemptionEnds) / 1000) * 1000;
  const taxable = Math.max(0, agi - Math.max(0, CT_TAX.exemption - lost));
  const first = CT_TAX.brackets.reduce(
    (sum, [from, rate], i) =>
      sum + Math.max(0, Math.min(taxable, CT_TAX.brackets[i + 1]?.[0] ?? Infinity) - from) * rate,
    0,
  );
  /** Table C: $25 for each $5,000 over $56,500, up to $250. */
  const addBack = agi <= 56500 ? 0 : Math.min(250, Math.ceil((agi - 56500) / 5000) * 25);
  let credit = 0;
  for (const [from, rate] of CT_TAX.credits) if (agi > from) credit = rate;
  return (first + addBack + recapture(agi)) * (1 - credit);
}

/** The schedule amount at the nearest $10. Nothing is owed under $150. */
export function ctTable(net: number, children: number): number {
  const at = tens(net);
  if (at < CT_LOW) return 0;
  return CT_SCHEDULE[(Math.min(CT_TOP, at) - CT_LOW) / 10][col(children)];
}
/** Under $150 counts as low income too: the same rule sets that parent's amount, at nothing. */
export const ctShaded = (net: number, children: number) => tens(net) <= CT_SHADED[col(children)];

function income(p: CtParent, children: number) {
  const known = p.net != null;
  const work = pos(p.gross) * 52;
  const earned = p.selfEmployed ? work * 0.9235 : work;
  const capped = Math.min(earned, TX_TAX.socialSecurityWageBase);
  const payroll = (capped * 0.062 + earned * 0.0145) * (p.selfEmployed ? 2 : 1);
  const agi = work - (p.selfEmployed ? payroll / 2 : 0);
  const taxes = known
    ? 0
    : (payroll +
        singleFederalTax(Math.max(0, agi - TX_TAX.standardDeduction)) +
        ctStateTax(agi) +
        capped * CT_TAX.paidLeave) /
      52;
  const gross = known ? 0 : pos(p.gross) + pos(p.untaxed) + pos(p.childBenefit);
  const deductions = known ? 0 : pos(p.premiums) + pos(p.otherDeductions) + pos(p.otherOrders);
  /** Line 12d. */
  const before = known ? pos(p.net) : Math.max(0, gross - taxes - deductions);
  const kids = known ? 0 : Math.floor(pos(p.otherChildren));
  const reserved = kids > 0 ? (ctTable(before, children + kids) / (children + kids)) * kids : 0;
  return {
    known,
    gross,
    taxes,
    deductions,
    before,
    reserved,
    net: whole(Math.max(0, before - reserved)),
  };
}

export function calculateCt(i: CtInputs) {
  const children = col(i.children) + 1;
  const parents = { a: income(i.a, children), b: income(i.b, children) };
  /** § 46b-215a-2c(c)(7)(B): with shared custody the higher earner pays. */
  const shared = i.home === "shared";
  const payer: Who =
    i.home === "shared" ? (parents.a.net >= parents.b.net ? "a" : "b") : other(i.home);
  const payee = other(payer);
  const own = parents[payer].net;
  const combined = tens(parents.a.net + parents.b.net);
  const low = ctShaded(own, children);
  const percent = (w: Who) =>
    combined > 0 ? Math.min(100, whole((parents[w].net / combined) * 100)) : 0;
  const share = { a: percent("a"), b: percent("b") };
  const basic = low ? ctTable(own, children) : ctTable(combined, children);
  const part = low ? basic : (basic * share[payer]) / 100;
  const benefit = pos(i[payer].childBenefit);
  const support = Math.max(0, whole(part - benefit));
  const high = !low && combined > CT_TOP;
  /** § 46b-215a-2c(a)(2). */
  const most = high
    ? Math.max(
        support,
        whole((((combined * CT_TOP_PERCENT[children - 1]) / 100) * share[payer]) / 100 - benefit),
      )
    : support;

  /** Lines 21 to 28. */
  const left = {
    [payer]: Math.max(0, own - support - benefit),
    [payee]: parents[payee].net + support + benefit,
  } as Record<Who, number>;
  const pool = left.a + left.b;
  const payerPercent = pool > 0 ? whole((left[payer] / pool) * 100) : 0;
  const medical = low ? Math.min(50, payerPercent) : payerPercent;
  const care = !ctShaded(left[payer], children)
    ? payerPercent
    : ctShaded(left[payee], children)
      ? Math.min(50, payerPercent)
      : 20;
  const careCost = pos(i[payee].childCare);
  const careAmount = whole((careCost * care) / 100);

  return {
    parents,
    shared,
    payer,
    payee,
    combined,
    share,
    low,
    basic,
    part,
    benefit,
    support,
    high,
    most,
    left,
    medical,
    care,
    careCost,
    careAmount,
  };
}
