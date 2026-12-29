/**
 * New Hampshire child support, RSA 458-C: a percentage of both parents' net income, where net is
 * adjusted gross less a standard federal deduction the state publishes each April 1. Steps follow
 * the state's worksheet, DCSS 650.
 */

/** Amounts the Department of Health and Human Services put in force, RSA 458-C:2, VI and X. */
export const NH_EFFECTIVE_DATE = "2026-04-01";
/** RSA 458-C:2, X: 130% of the federal poverty guideline for one, monthly. */
export const NH_RESERVE = 1729;
/** RSA 458-C:2, V. */
export const NH_MINIMUM = 50;
/** The published table's first row and the end of its last. */
export const NH_TABLE_FROM = 1780;
export const NH_TABLE_TO = 226010;
/** RSA 458-C:3, V. */
export const NH_MEDICAL = 0.04;

/** RSA 458-C:3, I(a): yearly net income, then percent for 1, 2, 3, and 4 or more children. */
const PERCENTS = [
  [15000, 25.6, 35.5, 42.5, 45],
  [25000, 25, 35, 42, 44.5],
  [35000, 24, 33.5, 40.5, 43],
  [50000, 23, 31.5, 38, 40.5],
  [60000, 22, 30.5, 36.5, 39],
  [70000, 21.5, 30, 36, 38.5],
  [80000, 21, 29, 35, 37.5],
  [90000, 21, 28.5, 34.5, 37],
  [100000, 20, 27.5, 33, 35.5],
  [125000, 19, 26, 31, 33.5],
];

/** RSA 458-C:2, VI: 2026 monthly withholding for a single person claiming two (IRS Pub. 15-T). */
const ALLOWANCES = 716;
const BRACKETS = [
  [625, 0, 0.1],
  [1658, 103.3, 0.12],
  [4825, 483.34, 0.22],
  [9433, 1497.1, 0.24],
  [17440, 3418.78, 0.32],
  [21977, 4870.62, 0.35],
  [54008, 16081.47, 0.37],
];
const SOCIAL_SECURITY_TOP = 184500 / 12;
const EXTRA_MEDICARE_OVER = 200000 / 12;

const round = (n: number, places: number) => {
  const f = 10 ** places;
  return (Math.sign(n) * Math.round(Number((Math.abs(n) * f).toPrecision(13)))) / f;
};
const pos = (n: number | undefined) => Math.max(0, n ?? 0);

/** Net income for the $10 row that monthly adjusted gross income falls in, taken at its middle. */
export function nhNet(adjusted: number): number {
  const gross = Math.floor(pos(adjusted) / 10 + 1e-9) * 10 + 4.5;
  const taxed = gross - ALLOWANCES;
  let tax = 0;
  for (const [over, base, rate] of BRACKETS) if (taxed > over) tax = base + rate * (taxed - over);
  const fica =
    Math.min(gross, SOCIAL_SECURITY_TOP) * 0.062 +
    gross * 0.0145 +
    Math.max(0, gross - EXTRA_MEDICARE_OVER) * 0.009;
  return gross - tax - fica;
}

/** RSA 458-C:3, I: between the statute's rows, by each $100 of yearly net income. */
export function nhPercent(yearlyNet: number, children: number): number {
  const c = Math.min(4, Math.max(1, Math.floor(children)));
  const net = Math.floor(yearlyNet / 100 + 1e-9) * 100;
  const last = PERCENTS.length - 1;
  if (net <= PERCENTS[0][0]) return PERCENTS[0][c];
  if (net >= PERCENTS[last][0]) return PERCENTS[last][c];
  const i = PERCENTS.findIndex((p) => p[0] >= net);
  const [from, to] = [PERCENTS[i - 1], PERCENTS[i]];
  return from[c] + ((to[c] - from[c]) * (net - from[0])) / (to[0] - from[0]);
}

/** The state's Guideline Calculation Table. */
export function nhTable(adjusted: number, children: number) {
  if (adjusted < NH_TABLE_FROM || children < 1) return { net: 0, percent: 0, support: 0 };
  const net = nhNet(adjusted);
  const percent = nhPercent(net * 12, children);
  return { net: round(net, 2), percent, support: round((net * percent) / 100, 2) };
}

export interface NhParent {
  gross?: number;
  /** RSA 458-C:2, I(a): court-ordered support actually paid to others. */
  paidToOthers?: number;
  /** I(b): half of self-employment tax. */
  halfSelfEmploymentTax?: number;
  /** I(c): mandatory retirement. */
  retirement?: number;
  /** I(d): state income tax. */
  stateTax?: number;
  /** I-a: work-related child care. */
  childCare?: number;
  /** IV-a: health coverage for these children. */
  medical?: number;
}

export type NhFrequency = "weekly" | "biweekly" | "monthly";

export interface NhInputs {
  a: NhParent;
  b: NhParent;
  children: number;
  /** The parent who receives support. */
  with: "a" | "b";
  frequency: NhFrequency;
}

export interface NhOutputs {
  payer: "a" | "b";
  /** Worksheet line 6, combined. */
  combined: number;
  net: number;
  percent: number;
  /** Line 7A. */
  total: number;
  /** Line 9. */
  payerIncome: number;
  otherIncome: number;
  /** Line 10, to a hundredth of a percent. */
  share: number;
  /** Line 11. */
  owed: number;
  /** Line 13. */
  available: number;
  /** Line 14, each month. */
  monthly: number;
  /** Which of lines 11 and 13, or the minimum, set the number. */
  basis: "share" | "reserve" | "minimum";
  /** Line 15, at the chosen frequency, in whole dollars. */
  award: number;
  medical: { a: number; b: number };
  aboveTable: boolean;
  /** RSA 458-C:2, X-a: gross incomes within 10%, measured on the higher. */
  similar: boolean;
}

const PER_MONTH = { weekly: 4.33, biweekly: 2.17, monthly: 1 };

export function calculateNh(i: NhInputs): NhOutputs {
  const payer = i.with === "a" ? "b" : "a";
  const [o, r] = payer === "a" ? [i.a, i.b] : [i.b, i.a];
  const before = (p: NhParent) =>
    pos(p.gross) -
    pos(p.paidToOthers) -
    pos(p.halfSelfEmploymentTax) -
    pos(p.retirement) -
    pos(p.stateTax);
  const payerIncome = pos(before(o) - pos(o.childCare) - pos(o.medical));
  const beforeCosts = pos(before(r));
  const combined = round(payerIncome + beforeCosts, 2);
  const table = nhTable(combined, i.children);

  // The receiving parent's costs move the split, not the table amount.
  const otherIncome = pos(beforeCosts - pos(r.childCare) - pos(r.medical));
  const both = payerIncome + otherIncome;
  const share = both > 0 ? round(payerIncome / both, 4) : 0;
  const owed = round(share * table.support, 2);
  const available = round(payerIncome - NH_RESERVE, 2);
  const least = Math.min(owed, available);
  const monthly = Math.max(NH_MINIMUM, least);
  const [ga, gb] = [pos(i.a.gross), pos(i.b.gross)];
  return {
    payer,
    combined,
    net: table.net,
    percent: table.percent,
    total: table.support,
    payerIncome,
    otherIncome,
    share,
    owed,
    available,
    monthly,
    basis: least < NH_MINIMUM ? "minimum" : available < owed ? "reserve" : "share",
    award: round(monthly / PER_MONTH[i.frequency], 0),
    medical: { a: round(ga * NH_MEDICAL, 0), b: round(gb * NH_MEDICAL, 0) },
    aboveTable: combined >= NH_TABLE_TO,
    similar: ga > 0 && gb > 0 && Math.abs(ga - gb) <= Math.max(ga, gb) * 0.1 + 1e-9,
  };
}
