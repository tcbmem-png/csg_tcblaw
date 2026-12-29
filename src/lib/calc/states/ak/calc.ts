/**
 * Alaska child support, Civil Rule 90.3: a percentage of the obligor's adjusted
 * annual income, with separate formulas for shared, divided and hybrid custody.
 * Yearly amounts. The steps and the $600 floors follow court forms DR-305 to DR-308.
 */
export const AK_EFFECTIVE_DATE = "2023-10-16";
export const AK_INCOME_LIMIT = 138000;
export const AK_MINIMUM = 600;
export const AK_LOW_INCOME = { limit: 30000, deduction: 7500 };
/** Rule 90.3(a)(1)(B), (F), (G). */
export const AK_LIMITS = { retirement: 0.075, healthInsurance: 0.1, lifeInsurance: 1200 };
export const AK_SHARED_MIN = 30;

const cents = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

/** Rule 90.3(a)(2), in percent. */
export function akPercent(numChildren: number): number {
  if (numChildren <= 0) return 0;
  return numChildren <= 3 ? [20, 27, 33][numChildren - 1] : 33 + 3 * (numChildren - 3);
}

export interface AkParentInput {
  /** Yearly income from all sources, the Permanent Fund dividend included. */
  gross: number;
  /** Income tax, Social Security, Medicare, state unemployment tax, required union dues. */
  taxesAndDues: number;
  retirementMandatory: number;
  retirementVoluntary: number;
  /** Support paid for prior children and former spouses, and in-kind prior-child support. */
  priorSupport: number;
  /** Work-related child care for the children in this case. */
  childCare: number;
  ownHealthInsurance: number;
  lifeInsurance: number;
  /** Yearly premium this parent pays for the children's coverage. */
  childrenHealthInsurance: number;
}

export interface AkIncome {
  gross: number;
  deductions: number;
  /** Before the $138,000 limit. */
  net: number;
  lowIncome: boolean;
  capped: boolean;
  adjusted: number;
}

/** Rule 90.3(a)(1), (a)(5), (c)(2); DR-305 parts A to C. */
export function akIncome(p: AkParentInput): AkIncome {
  const gross = Math.max(0, p.gross);
  const pos = (n: number) => Math.max(0, n);
  // The 7.5% limit counts required contributions too, but never cuts them.
  const voluntary = Math.min(
    pos(p.retirementVoluntary),
    pos(gross * AK_LIMITS.retirement - pos(p.retirementMandatory)),
  );
  const deductions = cents(
    pos(p.taxesAndDues) +
      pos(p.retirementMandatory) +
      voluntary +
      pos(p.priorSupport) +
      pos(p.childCare) +
      Math.min(pos(p.ownHealthInsurance), gross * AK_LIMITS.healthInsurance) +
      Math.min(pos(p.lifeInsurance), AK_LIMITS.lifeInsurance),
  );
  const net = Math.max(0, cents(gross - deductions));
  const low =
    gross <= AK_LOW_INCOME.limit ? Math.max(0, gross - AK_LOW_INCOME.deduction) : Infinity;
  const lowIncome = low < net;
  const capped = net > AK_INCOME_LIMIT;
  return {
    gross,
    deductions,
    net,
    lowIncome,
    capped,
    adjusted: Math.min(net, low, AK_INCOME_LIMIT),
  };
}

export interface AkInputs {
  a: AkParentInput;
  b: AkParentInput;
  /** Children by custody. Primary means 70 percent or more of the year. */
  withA: number;
  withB: number;
  shared: number;
  /** Percent of the year the shared children are with Parent A, 30 to 70. */
  sharedPercentA?: number;
}

export type AkCustody = "primary" | "shared" | "divided" | "hybrid";

export interface AkOutputs {
  custody: AkCustody;
  a: AkIncome;
  b: AkIncome;
  /** Percent of income each parent owes for the children primarily with the other. */
  ratePrimaryA: number;
  ratePrimaryB: number;
  primaryA: number;
  primaryB: number;
  shared: null | {
    rate: number;
    fullA: number;
    fullB: number;
    netA: number;
    netB: number;
    owedByA: number;
    owedByB: number;
    /** The 1.5 figure was higher than the primary-custody amount. */
    limited: boolean;
  };
  /** Yearly, before health insurance. Positive: Parent A pays. */
  supportFromA: number;
  /** Half the children's premiums, from the parent who does not pay them. */
  healthFromA: number;
  netFromA: number;
}

const owed = (income: number, rate: number) =>
  rate <= 0 ? 0 : Math.max(AK_MINIMUM, cents((income * rate) / 100));

export function calculateAk(i: AkInputs): AkOutputs {
  const a = akIncome(i.a);
  const b = akIncome(i.b);
  const total = i.withA + i.withB + i.shared;
  const custody: AkCustody =
    i.shared > 0
      ? i.withA + i.withB > 0
        ? "hybrid"
        : "shared"
      : i.withA > 0 && i.withB > 0
        ? "divided"
        : "primary";
  // Hybrid custody uses an equal part of the percentage for all the children
  // (90.3(b)(3)); divided custody uses the percentage for each group (DR-307).
  const rate = (n: number) =>
    custody === "hybrid" ? (akPercent(total) * n) / Math.max(1, total) : akPercent(n);

  const ratePrimaryA = rate(i.withB);
  const ratePrimaryB = rate(i.withA);
  const primaryA = owed(a.adjusted, ratePrimaryA);
  const primaryB = owed(b.adjusted, ratePrimaryB);

  let shared: AkOutputs["shared"] = null;
  if (i.shared > 0) {
    const timeA = Math.min(100 - AK_SHARED_MIN, Math.max(AK_SHARED_MIN, i.sharedPercentA ?? 50));
    const r = rate(i.shared);
    const fullA = owed(a.adjusted, r);
    const fullB = owed(b.adjusted, r);
    // Each amount times the other parent's share of the time.
    const netA = cents((fullA * (100 - timeA)) / 100);
    const netB = cents((fullB * timeA) / 100);
    const raw = cents(Math.abs(netA - netB) * 1.5);
    const full = netA > netB ? fullA : fullB;
    const amount = Math.min(raw, full);
    shared = {
      rate: r,
      fullA,
      fullB,
      netA,
      netB,
      owedByA: netA > netB ? amount : 0,
      owedByB: netB > netA ? amount : 0,
      limited: raw > full,
    };
  }

  const supportFromA = cents(primaryA + (shared?.owedByA ?? 0) - primaryB - (shared?.owedByB ?? 0));
  const healthFromA = cents(
    (Math.max(0, i.b.childrenHealthInsurance) - Math.max(0, i.a.childrenHealthInsurance)) / 2,
  );
  return {
    custody,
    a,
    b,
    ratePrimaryA,
    ratePrimaryB,
    primaryA,
    primaryB,
    shared,
    supportFromA,
    healthFromA,
    netFromA: cents(supportFromA + healthFromA),
  };
}
