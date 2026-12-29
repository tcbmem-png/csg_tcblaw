/**
 * New York child support, the Child Support Standards Act: Family Court Act
 * § 413(1), the same rule as Domestic Relations Law § 240(1-b). Yearly amounts.
 *
 * YEARLY: NY_FIGURES' poverty level and self-support reserve change each March 1.
 * The income amount changes March 1 of even years (Social Services Law
 * § 111-i(2)(b)). All three are printed on the state's chart, LDSS 4515.
 */
import { TX_TAX } from "../tx/calc";

export const NY_EFFECTIVE_DATE = "2026-03-01";
export const NY_FIGURES = {
  year: 2026,
  combinedIncomeAmount: 193000,
  povertyLevel: 15960,
  selfSupportReserve: 21546,
};

/** § 413(1)(b)(3). Five or more children: "no less than" 35 percent. */
export function nyPercent(numChildren: number): number {
  return [17, 25, 29, 31, 35][Math.min(5, Math.max(1, numChildren)) - 1];
}

const cents = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

/** An employee's share of FICA on a year of wages. */
export function nyFica(wages: number): number {
  return cents(Math.min(wages, TX_TAX.socialSecurityWageBase) * 0.062 + wages * 0.0145);
}

export interface NyParentInput {
  /** Yearly income before deductions. */
  gross: number;
  /** FICA paid. Null: estimated as if all income were wages. */
  fica: number | null;
  /** Other amounts § 413(1)(b)(5)(vii) subtracts. */
  otherDeductions: number;
  /** Yearly cost of the children's health insurance this parent pays. */
  healthInsurance: number;
}

export interface NyInputs {
  a: NyParentInput;
  b: NyParentInput;
  numChildren: number;
  /** Where the children live most of the time, or "equal". */
  custody: "a" | "b" | "equal";
  /** Yearly child care that lets the custodial parent work or study. */
  childCare: number;
  /** Apply the percentage to combined income above the statutory amount too. */
  includeAbove?: boolean;
}

export type NyLowIncome = "none" | "reserve" | "poverty";

export interface NyOutputs {
  incomeA: number;
  incomeB: number;
  combined: number;
  percent: number;
  payer: "a" | "b";
  payerIncome: number;
  payerShare: number;
  /** Combined income the percentage was applied to. */
  incomeUsed: number;
  shareOfBasic: number;
  /** The payer's share if the percentage reached all combined income. */
  shareOfAll: number;
  lowIncome: NyLowIncome;
  basic: number;
  childCare: number;
  /** Positive when the custodial parent pays the premium, negative when the payer does. */
  health: number;
  /** False when § 413(1)(d) takes the add-ons out or leaves them to the court. */
  addOnsIncluded: boolean;
  yearly: number;
}

function cssaIncome(p: NyParentInput): number {
  const gross = Math.max(0, p.gross);
  return Math.max(0, cents(gross - (p.fica ?? nyFica(gross)) - Math.max(0, p.otherDeductions)));
}

export function calculateNy(i: NyInputs): NyOutputs {
  const F = NY_FIGURES;
  const incomeA = cssaIncome(i.a);
  const incomeB = cssaIncome(i.b);
  const combined = cents(incomeA + incomeB);
  const percent = nyPercent(i.numChildren);
  // Equal time: the parent with the greater share is the noncustodial parent.
  // Baraby v. Baraby, 250 A.D.2d 201 (3d Dep't 1998).
  const payer = i.custody === "a" ? "b" : i.custody === "b" ? "a" : incomeA >= incomeB ? "a" : "b";
  const payerIncome = payer === "a" ? incomeA : incomeB;
  const payerShare = combined > 0 ? payerIncome / combined : 0;
  const incomeUsed = i.includeAbove ? combined : Math.min(combined, F.combinedIncomeAmount);
  const shareOfBasic = cents((incomeUsed * percent * payerShare) / 100);
  const shareOfAll = cents((payerIncome * percent) / 100);

  // § 413(1)(d)
  const left = cents(payerIncome - shareOfBasic);
  const lowIncome: NyLowIncome =
    left < F.povertyLevel ? "poverty" : left < F.selfSupportReserve ? "reserve" : "none";
  const basic =
    lowIncome === "poverty"
      ? 300
      : lowIncome === "reserve"
        ? Math.max(600, cents(payerIncome - F.selfSupportReserve))
        : shareOfBasic;

  const custodial = payer === "a" ? i.b : i.a;
  const paying = payer === "a" ? i.a : i.b;
  const childCare = cents(Math.max(0, i.childCare) * payerShare);
  const health = cents(
    Math.max(0, custodial.healthInsurance) * payerShare -
      Math.max(0, paying.healthInsurance) * (1 - payerShare),
  );
  const addOnsIncluded = lowIncome === "none";
  return {
    incomeA,
    incomeB,
    combined,
    percent,
    payer,
    payerIncome,
    payerShare,
    incomeUsed,
    shareOfBasic,
    shareOfAll,
    lowIncome,
    basic,
    childCare,
    health,
    addOnsIncluded,
    yearly: addOnsIncluded ? Math.max(0, cents(basic + childCare + health)) : basic,
  };
}
