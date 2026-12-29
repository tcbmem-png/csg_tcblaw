/**
 * Texas child support, Tex. Fam. Code ch. 154: a percentage of the obligor's
 * monthly net resources. The other parent's income is not in the formula.
 *
 * Checked against the Attorney General's Monthly Child Support Calculator
 * (csapps.oag.texas.gov) on December 29, 2026: fixtures.json.
 *
 * YEARLY: TX_TAX changes every January. The $11,700 limit changes September 1,
 * 2031 (§ 154.125(a-1)).
 */
export const TX_TAX = {
  year: 2027,
  /** Rev. Proc. 2026-35, § 3.15 and Table 3, single filer. */
  standardDeduction: 16600,
  brackets: [
    [0, 0.1],
    [12800, 0.12],
    [52025, 0.22],
    [109125, 0.24],
    [208325, 0.32],
    [264550, 0.35],
    [661375, 0.37],
  ] as ReadonlyArray<readonly [number, number]>,
  /** SSA notice, 91 FR 67380. */
  socialSecurityWageBase: 192300,
};
export const TX_EFFECTIVE_DATE = "2025-09-01";
export const TX_NET_RESOURCES_LIMIT = 11700;
export const TX_LOW_INCOME_LIMIT = 1000;
/** § 154.181(e), § 154.1815(a): share of gross resources. */
export const TX_MEDICAL_LIMIT = 0.09;
export const TX_DENTAL_LIMIT = 0.015;

const cents = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

export interface TxInputs {
  /** Monthly wages or net self-employment income, by source. */
  income: number;
  selfEmployed: boolean;
  /** Other countable income with no Social Security or Medicare tax on it. */
  otherIncome?: number;
  /** Use these taxes instead of the computed ones. */
  taxesOverride?: number;
  unionDues?: number;
  stateIncomeTax?: number;
  /** Only when the obligor pays no Social Security tax, § 154.062(d)(6). */
  mandatoryRetirement?: number;
  /** Monthly cost for the children in this case. */
  healthInsurance?: number;
  dentalInsurance?: number;
  /** Who carries it. The obligee's cost is paid back as additional support. */
  insuranceBy?: "obligor" | "obligee";
  numChildren: number;
  otherChildren?: number;
  /** Paid to the child on the obligor's disability or old-age record. */
  childBenefits?: number;
}

export interface TxOutputs {
  gross: number;
  socialSecurity: number;
  medicare: number;
  federalIncomeTax: number;
  /** Health and dental amounts used, after the reasonable-cost limits. */
  health: number;
  dental: number;
  insuranceLimited: boolean;
  otherDeductions: number;
  netResources: number;
  lowIncome: boolean;
  overLimit: boolean;
  /** Percent, to two decimals, as the statute's tables print it. */
  percentage: number;
  guideline: number;
  childBenefits: number;
  /** Paid on top when the obligee carries the insurance. */
  additionalSupport: number;
  total: number;
}

/** A year's federal income tax for a single filer, on taxable income. */
export function singleFederalTax(taxable: number): number {
  let tax = 0;
  TX_TAX.brackets.forEach(([from, rate], i) => {
    const to = TX_TAX.brackets[i + 1]?.[0] ?? Infinity;
    if (taxable > from) tax += (Math.min(taxable, to) - from) * rate;
  });
  return tax;
}

export function txTaxes(income: number, selfEmployed: boolean, otherIncome = 0) {
  const base = TX_TAX.socialSecurityWageBase / 12;
  const earned = selfEmployed ? income * 0.9235 : income;
  const socialSecurity = cents(Math.min(earned, base) * (selfEmployed ? 0.124 : 0.062));
  const medicare = cents(earned * (selfEmployed ? 0.029 : 0.0145));
  const taxable = Math.max(
    0,
    (income + otherIncome) * 12 -
      (selfEmployed ? (socialSecurity + medicare) * 6 : 0) -
      TX_TAX.standardDeduction,
  );
  return { socialSecurity, medicare, federalIncomeTax: cents(singleFederalTax(taxable) / 12) };
}

const onePercent = (low: boolean, n: number) => (low ? 10 : 15) + 5 * Math.min(5, Math.max(1, n));

/**
 * § 154.125 for one household. With other children, the § 154.128 steps, which
 * reproduce every cell of the § 154.129 tables to two decimals.
 */
export function txPercentage(lowIncome: boolean, numChildren: number, otherChildren = 0): number {
  const own = onePercent(lowIncome, numChildren);
  if (otherChildren <= 0) return own;
  const total = numChildren + otherChildren;
  const credit = (onePercent(lowIncome, total) / 100 / total) * otherChildren;
  return cents(own * (1 - credit));
}

export function calculateTx(i: TxInputs): TxOutputs {
  const income = Math.max(0, i.income);
  const other = Math.max(0, i.otherIncome ?? 0);
  const gross = income + other;
  const t =
    i.taxesOverride != null
      ? { socialSecurity: 0, medicare: 0, federalIncomeTax: Math.max(0, i.taxesOverride) }
      : txTaxes(income, i.selfEmployed, other);
  const obligeeCarries = i.insuranceBy === "obligee";
  const wantHealth = Math.max(0, i.healthInsurance ?? 0);
  const wantDental = Math.max(0, i.dentalInsurance ?? 0);
  // The limits cap what the obligor can be ordered to pay back.
  const health = obligeeCarries
    ? Math.min(wantHealth, cents(gross * TX_MEDICAL_LIMIT))
    : wantHealth;
  const dental = obligeeCarries ? Math.min(wantDental, cents(gross * TX_DENTAL_LIMIT)) : wantDental;
  const otherDeductions =
    Math.max(0, i.unionDues ?? 0) +
    Math.max(0, i.stateIncomeTax ?? 0) +
    Math.max(0, i.mandatoryRetirement ?? 0);
  const netResources = Math.max(
    0,
    cents(
      gross -
        t.socialSecurity -
        t.medicare -
        t.federalIncomeTax -
        health -
        dental -
        otherDeductions,
    ),
  );
  const lowIncome = netResources < TX_LOW_INCOME_LIMIT;
  const percentage = txPercentage(lowIncome, i.numChildren, i.otherChildren);
  const guideline = cents((Math.min(netResources, TX_NET_RESOURCES_LIMIT) * percentage) / 100);
  const childBenefits = Math.max(0, i.childBenefits ?? 0);
  const additionalSupport = obligeeCarries ? cents(health + dental) : 0;
  return {
    gross,
    ...t,
    health,
    dental,
    insuranceLimited: health < wantHealth || dental < wantDental,
    otherDeductions,
    netResources,
    lowIncome,
    overLimit: netResources > TX_NET_RESOURCES_LIMIT,
    percentage,
    guideline,
    childBenefits,
    additionalSupport,
    total: cents(Math.max(0, guideline - childBenefits) + additionalSupport),
  };
}
