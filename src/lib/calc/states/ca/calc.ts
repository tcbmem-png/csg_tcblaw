/**
 * California child support, Fam. Code §§ 4050-4076: CS = K[HN - (H%)(TN)] on
 * both parents' net disposable income and the time each has the children.
 */
import { caTaxes, type Filing, type Taxes } from "./taxes";

export const CA_EFFECTIVE_DATE = "2024-09-01";
/** § 4055(b)(4). */
export const CA_MULTIPLIERS = [1, 1.6, 2, 2.3, 2.5, 2.625, 2.75, 2.813, 2.844, 2.86];

/**
 * § 4055(b)(7): full-time work at the state minimum wage, before taxes.
 * YEARLY: add the new wage each January.
 */
export const CA_MINIMUM_WAGE: ReadonlyArray<readonly [from: string, hourly: number]> = [
  ["2026-01-01", 16.9],
  ["2027-01-01", 17.4],
];
export function caLowIncomeThreshold(on: string): number {
  const wage = CA_MINIMUM_WAGE.filter(([from]) => from <= on).pop() ?? CA_MINIMUM_WAGE[0];
  return (wage[1] * 40 * 52) / 12;
}

/** The share of total net income for one child, § 4055(b)(3), before time. */
export function caKFraction(tn: number): number {
  if (tn <= 2900) return 0.165 + tn / 82857;
  if (tn <= 5000) return 0.131 + tn / 42149;
  if (tn <= 10000) return 0.25;
  if (tn <= 15000) return 0.1 + 1499 / tn;
  return 0.12 + 1200 / tn;
}

export interface CaParent {
  /** All monthly. */
  wages?: number;
  selfEmployment?: number;
  otherTaxable?: number;
  untaxed?: number;
  filing: Filing;
  dependents: number;
  healthInsurance?: number;
  healthPreTax?: boolean;
  unionDues?: number;
  retirement?: number;
  /** Support paid for other children or a former spouse, § 4059(e). */
  supportPaid?: number;
  /** Net disposable income already worked out. Replaces everything above. */
  netOverride?: number;
  /** § 4062(a) costs this parent pays: work child care, uninsured health costs. */
  childCare?: number;
  healthCosts?: number;
}

export interface CaNet {
  gross: number;
  /** Monthly, null when the net figure was typed in. */
  taxes: Taxes | null;
  deductions: number;
  net: number;
}

const pos = (n: number | undefined) => Math.max(0, n ?? 0);

/** § 4059. */
export function caNetIncome(p: CaParent): CaNet {
  if (p.netOverride != null) {
    const net = pos(p.netOverride);
    return { gross: net, taxes: null, deductions: 0, net };
  }
  const gross = pos(p.wages) + pos(p.selfEmployment) + pos(p.otherTaxable) + pos(p.untaxed);
  const year = caTaxes({
    filing: p.filing,
    dependents: p.dependents,
    wages: pos(p.wages) * 12,
    selfEmployment: pos(p.selfEmployment) * 12,
    otherTaxable: pos(p.otherTaxable) * 12,
    childCare: p.filing === "hoh" ? pos(p.childCare) * 12 : 0,
    preTax: p.healthPreTax ? pos(p.healthInsurance) * 12 : 0,
    retirement: pos(p.retirement) * 12,
  });
  const taxes: Taxes = {
    federal: year.federal / 12,
    state: year.state / 12,
    selfEmploymentTax: year.selfEmploymentTax / 12,
    fica: year.fica / 12,
    sdi: year.sdi / 12,
  };
  const deductions =
    pos(p.healthInsurance) + pos(p.unionDues) + pos(p.retirement) + pos(p.supportPaid);
  const total =
    taxes.federal + taxes.state + taxes.selfEmploymentTax + taxes.fica + taxes.sdi + deductions;
  return { gross, taxes, deductions, net: Math.max(0, Math.round(gross - total)) };
}

const costs = (p: CaParent) => pos(p.childCare) + pos(p.healthCosts);

export interface CaInputs {
  a: CaParent;
  b: CaParent;
  /** Percent of the time with Parent A, averaged over the children. */
  timeA: number;
  numChildren: number;
  /** For the low-income threshold, YYYY-MM-DD. */
  on: string;
  /** § 4055(b)(7) is presumed. False when a court finds it rebutted. */
  lowIncome?: boolean;
}

export interface CaOutputs {
  a: CaNet;
  b: CaNet;
  total: number;
  higher: "a" | "b";
  /** Percent of time with the higher earner. */
  timeHigher: number;
  k: number;
  multiplier: number;
  payer: "a" | "b" | null;
  /** § 4055 before any low-income adjustment. */
  guideline: number;
  /** The most § 4055(b)(7) can take off. Null when the payer is not under the limit. */
  lowIncomeReduction: number | null;
  basic: number;
  /** § 4061: what each parent owes the other for shared costs, net. Above zero, A pays. */
  addOnsFromA: number;
  addOnShareA: number;
  /** Above zero, Parent A pays. */
  netFromA: number;
}

export function calculateCa(i: CaInputs): CaOutputs {
  const a = caNetIncome(i.a);
  const b = caNetIncome(i.b);
  const total = a.net + b.net;
  const higher = a.net >= b.net ? "a" : "b";
  const timeHigher = higher === "a" ? i.timeA : 100 - i.timeA;
  const h = timeHigher / 100;
  const k = (h <= 0.5 ? 1 + h : 2 - h) * caKFraction(total);
  const multiplier = CA_MULTIPLIERS[Math.min(10, Math.max(1, i.numChildren)) - 1];
  const signed = total > 0 ? k * (Math.max(a.net, b.net) - h * total) * multiplier : 0;
  const guideline = Math.abs(signed);
  // § 4055(b)(5): below zero, the lower earner pays.
  const payer = guideline < 0.005 ? null : signed > 0 === (higher === "a") ? "a" : "b";
  const payerNet = payer === "a" ? a.net : b.net;
  const limit = caLowIncomeThreshold(i.on);
  const lowIncomeReduction =
    payer && payerNet < limit ? (guideline * (limit - payerNet)) / limit : null;
  const basic = guideline - (i.lowIncome === false ? 0 : (lowIncomeReduction ?? 0));

  // § 4061(d): the payer's net income is reduced by the basic support.
  const adjustedA = Math.max(0, a.net - (payer === "a" ? basic : 0));
  const adjustedB = Math.max(0, b.net - (payer === "b" ? basic : 0));
  const adjusted = adjustedA + adjustedB;
  const addOnShareA = adjusted > 0 ? adjustedA / adjusted : 0.5;
  const addOnsFromA = costs(i.b) * addOnShareA - costs(i.a) * (1 - addOnShareA);

  return {
    a,
    b,
    total,
    higher,
    timeHigher,
    k,
    multiplier,
    payer,
    guideline,
    lowIncomeReduction,
    basic,
    addOnsFromA,
    addOnShareA,
    netFromA: (payer === "b" ? -basic : payer === "a" ? basic : 0) + addOnsFromA,
  };
}
