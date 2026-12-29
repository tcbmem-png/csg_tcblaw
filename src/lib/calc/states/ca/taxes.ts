/**
 * Income taxes for California net disposable income, Fam. Code § 4059(a): the
 * tax actually payable, after credits. Matched to the state's certified
 * Guideline Calculator on December 29, 2026 (fixtures.json).
 *
 * YEARLY: every figure here. The state's calculator was using 2026 federal
 * figures with 2025 California figures, because the Franchise Tax Board had not
 * finished its 2026 ones. This file does the same. Update it when theirs changes.
 */
export type Filing = "single" | "hoh";
type Brackets = ReadonlyArray<readonly [from: number, rate: number]>;

export const CA_TAX = {
  year: 2026,
  /** Rev. Proc. 2025-32; SSA wage base for 2026. */
  federal: {
    standardDeduction: { single: 16100, hoh: 24150 },
    brackets: {
      single: [
        [0, 0.1],
        [12400, 0.12],
        [50400, 0.22],
        [105700, 0.24],
        [201775, 0.32],
        [256225, 0.35],
        [640600, 0.37],
      ] as Brackets,
      hoh: [
        [0, 0.1],
        [17700, 0.12],
        [67450, 0.22],
        [105700, 0.24],
        [201750, 0.32],
        [256200, 0.35],
        [640600, 0.37],
      ] as Brackets,
    },
    /** State income tax and SDI, when they beat the standard deduction. */
    saltLimit: 40400,
    saltFloor: 10000,
    saltPhaseout: 505000,
    childCredit: 2200,
    childCreditRefundable: 1700,
    childCreditPhaseout: 200000,
    socialSecurityWageBase: 184500,
    /** By qualifying children, 0 to 3: earned income amount, most, phaseout start, rate. */
    eitc: [
      [8680, 664, 10860, 0.0765],
      [13020, 4427, 23890, 0.1598],
      [18290, 7316, 23890, 0.2106],
      [18290, 8231, 23890, 0.2106],
    ] as const,
  },
  /** Franchise Tax Board, 2025 Form 540 and FTB 3514. */
  state: {
    standardDeduction: { single: 5706, hoh: 11412 },
    brackets: {
      single: [
        [0, 0.01],
        [11079, 0.02],
        [26264, 0.04],
        [41452, 0.06],
        [57542, 0.08],
        [72724, 0.093],
        [371479, 0.103],
        [445771, 0.113],
        [742953, 0.123],
      ] as Brackets,
      hoh: [
        [0, 0.01],
        [22173, 0.02],
        [52530, 0.04],
        [67716, 0.06],
        [83805, 0.08],
        [98990, 0.093],
        [505208, 0.103],
        [606251, 0.113],
        [1010417, 0.123],
      ] as Brackets,
    },
    personalCredit: 153,
    dependentCredit: 475,
    /** Exemption credits shrink above these incomes. */
    creditPhaseout: { single: 252203, hoh: 378310 },
    renterCredit: { single: 60, hoh: 120 },
    renterLimit: { single: 53994, hoh: 107987 },
    /** State disability insurance, on all wages, 2026. */
    sdi: 0.013,
    /** By children, 0 to 3: phase rate, peak income, and the slope of the last stretch. */
    eitc: [
      [0.065025, 4661, 0.0092],
      [0.289, 6998, 0.0301],
      [0.34, 9823, 0.04194],
      [0.3825, 9823, 0.04257],
    ] as const,
    eitcLimit: 32900,
  },
};

const bracketTax = (taxable: number, brackets: Brackets) =>
  brackets.reduce((tax, [from, rate], i) => {
    const to = brackets[i + 1]?.[0] ?? Infinity;
    return taxable > from ? tax + (Math.min(taxable, to) - from) * rate : tax;
  }, 0);

/**
 * I.R.C. § 21, as amended for 2026: 50 percent, falling to 35 by $45,000, and
 * again from $75,000 to a floor of 20. On up to $3,000 for one child, $6,000 for more.
 */
function careCredit(i: TaxInputs, earned: number, agi: number) {
  const cost = Math.min(i.childCare, i.dependents > 1 ? 6000 : i.dependents ? 3000 : 0, earned);
  const steps = (over: number) => Math.ceil(Math.max(0, agi - over) / 2000);
  const rate = Math.max(20, Math.max(35, 50 - steps(15000)) - steps(75000)) / 100;
  // Rev. & Tax. Code § 17052.6: a share of the federal figure, nothing over $100,000.
  const share = agi <= 40000 ? 0.5 : agi <= 70000 ? 0.43 : agi <= 100000 ? 0.34 : 0;
  return { federal: cost * rate, state: cost * rate * share };
}

export interface TaxInputs {
  filing: Filing;
  /** Children claimed as dependents, all under 17. */
  dependents: number;
  /** By the year. */
  wages: number;
  selfEmployment: number;
  otherTaxable: number;
  /** Work child care this parent pays, when the children live mostly there. */
  childCare: number;
  /** Health premiums taken out before tax. */
  preTax: number;
  /** Mandatory retirement, taxed later. */
  retirement: number;
}

export interface Taxes {
  federal: number;
  state: number;
  selfEmploymentTax: number;
  fica: number;
  sdi: number;
}

function federalEitc(earned: number, agi: number, children: number): number {
  const [top, most, start, rate] = CA_TAX.federal.eitc[Math.min(3, children)];
  const phaseIn = Math.min(most, (earned * most) / top);
  return Math.max(0, phaseIn - rate * Math.max(0, Math.max(earned, agi) - start));
}

function californiaEitc(earned: number, agi: number, children: number): number {
  const { eitc, eitcLimit } = CA_TAX.state;
  if (agi > eitcLimit) return 0;
  const [rate, peak, tail] = eitc[Math.min(3, children)];
  const at = (x: number) =>
    x <= peak ? rate * x : Math.max(rate * (2 * peak - x), tail * (eitcLimit - x), 0);
  // The state's table reads from the middle of each $50 row.
  const row = (x: number) => (x <= 0 ? 0 : Math.round(at(Math.ceil(x / 50) * 50 - 25)));
  return agi < peak ? Math.min(row(earned), row(agi)) : row(earned);
}

/** A year's taxes. Below zero means credits are paid back to the parent. */
export function caTaxes(i: TaxInputs): Taxes {
  const F = CA_TAX.federal;
  const S = CA_TAX.state;
  const wages = Math.max(0, i.wages - i.preTax);
  const fica = Math.min(wages, F.socialSecurityWageBase) * 0.062 + wages * 0.0145;
  const seBase = i.selfEmployment * 0.9235;
  const selfEmploymentTax =
    Math.min(seBase, Math.max(0, F.socialSecurityWageBase - wages)) * 0.124 + seBase * 0.029;
  const agi = Math.max(
    0,
    wages + i.selfEmployment + i.otherTaxable - i.retirement - selfEmploymentTax / 2,
  );
  const earned = Math.max(0, wages - i.retirement + i.selfEmployment - selfEmploymentTax / 2);

  const care = careCredit(i, earned, agi);
  const over = Math.ceil(Math.max(0, agi - S.creditPhaseout[i.filing]) / 2500) * 6;
  const credits =
    Math.max(0, S.personalCredit - over) + i.dependents * Math.max(0, S.dependentCredit - over);
  const renter = agi <= S.renterLimit[i.filing] ? S.renterCredit[i.filing] : 0;
  const stateTax = Math.max(
    0,
    bracketTax(Math.max(0, agi - S.standardDeduction[i.filing]), S.brackets[i.filing]) -
      credits -
      renter -
      care.state,
  );
  const state = stateTax - californiaEitc(earned, agi, i.dependents);
  const sdi = wages * S.sdi;

  const saltLimit = Math.max(F.saltFloor, F.saltLimit - 0.3 * Math.max(0, agi - F.saltPhaseout));
  const deduction = Math.max(F.standardDeduction[i.filing], Math.min(saltLimit, stateTax + sdi));
  const beforeCredits = Math.max(
    0,
    bracketTax(Math.max(0, agi - deduction), F.brackets[i.filing]) - care.federal,
  );
  const childCredit = Math.max(
    0,
    F.childCredit * i.dependents - 50 * Math.ceil(Math.max(0, agi - F.childCreditPhaseout) / 1000),
  );
  const used = Math.min(beforeCredits, childCredit);
  const refundable = Math.min(
    childCredit - used,
    F.childCreditRefundable * i.dependents,
    Math.max(0, earned - 2500) * 0.15,
  );
  const federal =
    beforeCredits -
    used -
    refundable -
    federalEitc(earned, agi, i.dependents) +
    // The extra Medicare tax on earnings over $200,000.
    Math.max(0, wages + seBase - 200000) * 0.009;

  return { federal, state, selfEmploymentTax, fica, sdi };
}
