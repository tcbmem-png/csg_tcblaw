/**
 * South Dakota child support, SDCL §§ 25-7-6.1 to 25-7-6.27: both parents' net income on one
 * schedule, split by share, with a low-income comparison. Percents and amounts are whole numbers,
 * as the state's calculator shows them.
 */
import { TX_TAX } from "../tx/calc";
import { SD_SCHEDULE } from "./scale";

/** SL 2026, ch 121. The schedule itself is from SL 2022, ch 80. */
export const SD_EFFECTIVE_DATE = "2026-07-01";
/** § 25-7-6.2: the reserve built into the schedule's bold area. */
export const SD_RESERVE = 871;
export const SD_FLOOR = 950;
export const SD_TOP = 30000;
/** The last bold row in the published schedule, by children. */
export const SD_BOLD_TO = [1200, 1350, 1550, 1700, 1850, 2000];
/** The state minimum wage from January 1, 2027. §§ 25-7-6.4 and 6.26 presume 1,820 hours a year. */
export const SD_MINIMUM_WAGE = 12.3;
export const SD_MINIMUM_MONTHLY = (SD_MINIMUM_WAGE * 1820) / 12;
/** § 25-7-6.27. */
export const SD_SHARED_NIGHTS = 180;
/** § 25-7-6.14: nights a month, and the least and most a court may take off for them. */
export const SD_ABATEMENT_NIGHTS = 6;
export const SD_ABATEMENT = [0.38, 0.66] as const;
/** § 25-7-6.16: insurance is reasonable in cost up to this part of net income. */
export const SD_INSURANCE_LIMIT = 0.08;

const whole = (n: number) => Math.round(Number(n.toPrecision(13)));
const pos = (n: number | undefined) => Math.max(0, n ?? 0);
const count = (n: number | undefined) => Math.floor(pos(n));

/** § 25-7-6.2. Above $30,000 this is the top row; § 25-7-6.9 leaves the rest to a court. */
export function sdBasic(monthly: number, children: number): number {
  const n = Math.min(6, count(children));
  if (n < 1) return 0;
  const row = Math.ceil(pos(whole(monthly) - SD_FLOOR) / 50);
  return SD_SCHEDULE[Math.min(row, SD_SCHEDULE.length - 1)][n - 1];
}

export interface SdParent {
  /** Monthly net income, if known. Otherwise it is worked out from gross. */
  net?: number;
  gross?: number;
  selfEmployed?: boolean;
  /** § 25-7-6.7(3): counts up to 10% of gross. */
  retirement?: number;
  /** § 25-7-6.7(4), (5): unreimbursed work costs, and other support orders paid. */
  other?: number;
  insurance?: number;
  childCare?: number;
}

export interface SdNet {
  known: boolean;
  gross: number;
  taxes: number;
  deductions: number;
  net: number;
}

type Tax = Pick<typeof TX_TAX, "standardDeduction" | "brackets" | "socialSecurityWageBase">;

/** § 25-7-6.7: a single taxpayer, monthly payroll. South Dakota has no income tax. */
export function sdNet(p: SdParent, tax: Tax = TX_TAX): SdNet {
  if (p.net !== undefined)
    return { known: true, gross: 0, taxes: 0, deductions: 0, net: whole(pos(p.net)) };
  const gross = pos(p.gross);
  const year = gross * 12;
  const earned = p.selfEmployed ? year * 0.9235 : year;
  const base =
    (Math.min(earned, tax.socialSecurityWageBase) * 0.062 + earned * 0.0145) *
    (p.selfEmployed ? 2 : 1);
  // I.R.C. § 3101(b)(2): 0.9% more Medicare tax over $200,000.
  const payroll = base + Math.max(0, earned - 200000) * 0.009;
  const taxable = year - tax.standardDeduction - (p.selfEmployed ? base / 2 : 0);
  const federal = tax.brackets.reduce((sum, [from, rate], i) => {
    const to = tax.brackets[i + 1]?.[0] ?? Infinity;
    return sum + Math.max(0, Math.min(taxable, to) - from) * rate;
  }, 0);
  const taxes = whole((payroll + federal) / 12);
  const deductions = whole(Math.min(pos(p.retirement), gross * 0.1) + pos(p.other));
  return { known: false, gross, taxes, deductions, net: pos(whole(gross - taxes - deductions)) };
}

export type SdCustody =
  /** The children live mostly with one parent. Nights a month are with the other. */
  | { kind: "primary"; with: "a" | "b"; nightsAMonth?: number }
  /** § 25-7-6.27: 180 nights a year or more in each home. */
  | { kind: "shared"; nightsWithA: number }
  /** § 25-7-6.23: some children with each parent. */
  | { kind: "split"; withA: number };

export interface SdInputs {
  a: SdParent;
  b: SdParent;
  children: number;
  custody: SdCustody;
}

/** One parent's support for the children who live with the other. */
export interface SdOwed {
  children: number;
  schedule: number;
  percent: number;
  share: number;
  /** On this parent's income alone, when it falls in the schedule's bold area. */
  alone: number | null;
  amount: number;
}

export interface SdShared {
  schedule: number;
  /** The schedule amount times 1.5. */
  raised: number;
  /** Each parent's part, for the nights in the other home. */
  a: number;
  b: number;
}

export interface SdOutputs {
  a: SdNet & { percent: number };
  b: SdNet & { percent: number };
  combined: number;
  owedByA: SdOwed | null;
  owedByB: SdOwed | null;
  shared: SdShared | null;
  basicPayer: "a" | "b" | null;
  basic: number;
  /** § 25-7-6.14: the least and most a court may take off for the nights, if it takes any. */
  abatement: { from: number; to: number } | null;
  insuranceOwed: { from: "a" | "b"; amount: number } | null;
  /** Set when a parent's part of the insurance was held to 8% of their net income. */
  insuranceLimited: boolean;
  careOwed: { from: "a" | "b"; amount: number } | null;
  payer: "a" | "b" | null;
  award: number;
  /** § 25-7-6.10(2): over half of the payer's net income is presumed a hardship. */
  hardship: boolean;
  overTop: boolean;
}

const side = (n: number) =>
  n === 0 ? null : { from: n > 0 ? ("a" as const) : ("b" as const), amount: Math.abs(n) };

export function calculateSd(i: SdInputs, tax: Tax = TX_TAX): SdOutputs {
  const na = sdNet(i.a, tax);
  const nb = sdNet(i.b, tax);
  const combined = na.net + nb.net;
  const percentA = combined > 0 ? whole((na.net / combined) * 100) : 0;
  const a = { ...na, percent: percentA };
  const b = { ...nb, percent: combined > 0 ? 100 - percentA : 0 };
  const children = count(i.children);

  const owed = (p: typeof a, n: number): SdOwed => {
    const schedule = sdBasic(combined, n);
    const share = whole((schedule * p.percent) / 100);
    const alone = p.net <= SD_BOLD_TO[Math.min(6, n) - 1] ? sdBasic(p.net, n) : null;
    const amount = alone === null ? share : Math.min(alone, share);
    return { children: n, schedule, percent: p.percent, share, alone, amount };
  };
  /** § 25-7-6.27, each parent's part times the other's nights, as line 10 of the state's Shared
   * Parenting worksheet has it. Above zero, Parent A pays. */
  const cross = (raised: number, nightsA: number) => {
    const partA = ((raised * a.percent) / 100) * ((365 - nightsA) / 365);
    const partB = ((raised * b.percent) / 100) * (nightsA / 365);
    return { a: whole(partA), b: whole(partB), net: whole(partA) - whole(partB) };
  };

  let owedByA: SdOwed | null = null;
  let owedByB: SdOwed | null = null;
  let shared: SdShared | null = null;
  let abatement: SdOutputs["abatement"] = null;
  let basic = 0;
  if (combined > 0 && children > 0) {
    const c = i.custody;
    if (c.kind === "split") {
      const withA = Math.min(children, count(c.withA));
      if (withA < children) owedByA = owed(a, children - withA);
      if (withA > 0) owedByB = owed(b, withA);
      basic = (owedByA?.amount ?? 0) - (owedByB?.amount ?? 0);
    } else if (c.kind === "shared") {
      const schedule = sdBasic(combined, children);
      const nights = Math.min(365, pos(c.nightsWithA));
      const raised = schedule * 1.5;
      const x = cross(raised, nights);
      shared = { schedule, raised, a: x.a, b: x.b };
      basic = x.net;
    } else {
      const aPays = c.with === "b";
      const o = owed(aPays ? a : b, children);
      if (aPays) owedByA = o;
      else owedByB = o;
      basic = aPays ? o.amount : -o.amount;
      const nights = Math.min(31, pos(c.nightsAMonth));
      if (nights >= SD_ABATEMENT_NIGHTS && o.amount > 0) {
        // No more than equal time under § 25-7-6.27 would take off.
        const equal = cross(o.schedule * 1.5, 182.5).net * (aPays ? 1 : -1);
        const most = pos(o.amount - equal);
        const off = (part: number) =>
          whole(Math.min(most, o.amount, ((o.amount * 12) / 365) * nights * part));
        abatement = { from: off(SD_ABATEMENT[0]), to: off(SD_ABATEMENT[1]) };
      }
    }
  }

  // § 25-7-6.16: insurance split by share, held to 8% of net income as the state's calculator does.
  let insuranceLimited = false;
  const insurance = (p: typeof a, cost: number) => {
    const share = whole((cost * p.percent) / 100);
    const most = whole(p.net * SD_INSURANCE_LIMIT);
    if (share > most) insuranceLimited = true;
    return Math.min(share, most);
  };
  const ins = insurance(a, pos(i.b.insurance)) - insurance(b, pos(i.a.insurance));
  const care =
    whole((pos(i.b.childCare) * a.percent) / 100) - whole((pos(i.a.childCare) * b.percent) / 100);
  const total = combined > 0 ? basic + ins + care : 0;
  const payer = total === 0 ? null : total > 0 ? "a" : "b";
  const award = Math.abs(total);
  return {
    a,
    b,
    combined,
    owedByA,
    owedByB,
    shared,
    basicPayer: basic === 0 ? null : basic > 0 ? "a" : "b",
    basic: Math.abs(basic),
    abatement,
    insuranceOwed: side(ins),
    insuranceLimited,
    careOwed: side(care),
    payer,
    award,
    hardship: payer !== null && award > (payer === "a" ? a : b).net / 2,
    overTop: combined > SD_TOP,
  };
}
