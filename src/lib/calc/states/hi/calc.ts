/**
 * Hawaii Child Support Guidelines (2024), HRS § 576D-7, in force April 1, 2024. Monthly amounts.
 * Line numbers are the Child Support Guidelines Worksheet and the Extensive Time-Sharing Worksheet.
 */
export const HI_EFFECTIVE_DATE = "2024-04-01";
/** § V.C, V.J.6, V.M, V.U. */
export const HI_FIGURES = { child: 455, sola: 1303, minimum: 91, reserve: 1693 } as const;
/**
 * Taxes in effect January 1, 2022, single, the guidelines' choice (§ V.J.4). The state's Table of
 * Incomes applies them to all of gross income with no deduction. Yearly brackets.
 */
export const HI_FEDERAL_2022: readonly (readonly [number, number])[] = [
  [0, 0.1],
  [10275, 0.12],
  [41775, 0.22],
  [89075, 0.24],
  [170050, 0.32],
  [215950, 0.35],
  [539900, 0.37],
];
export const HI_STATE_2022: readonly (readonly [number, number])[] = [
  [0, 0.014],
  [2400, 0.032],
  [4800, 0.055],
  [9600, 0.064],
  [14400, 0.068],
  [19200, 0.072],
  [24000, 0.076],
  [36000, 0.079],
  [48000, 0.0825],
  [150000, 0.09],
  [175000, 0.1],
  [200000, 0.11],
];
export const HI_WAGE_BASE = 12250;
export const HI_NIGHTS = 143;

type Who = "a" | "b";
type Pair = Record<Who, number>;
export interface HiParent {
  gross?: number;
  /** Self-employment income after ordinary business costs. */
  selfEmployment?: number;
  /** Income with no tax on it, spousal support received included. */
  untaxed?: number;
  spousalPaid?: number;
  childCare?: number;
  health?: number;
}
export interface HiInputs {
  a: HiParent;
  b: HiParent;
  children: number;
  /** Overnights a year with Parent B. */
  nightsB: number;
  /** Split custody: how many of the children live with Parent A. */
  splitA?: number;
}

const pos = (n: number | undefined) => Math.max(0, n ?? 0);
const whole = (n: number) => Math.round(n + 1e-9);
const cents = (n: number) => Math.round((n + 1e-9) * 100) / 100;
const both = (f: (w: Who) => number): Pair => ({ a: f("a"), b: f("b") });
const other = (w: Who): Who => (w === "a" ? "b" : "a");

function monthlyTax(table: readonly (readonly [number, number])[], month: number): number {
  const year = month * 12;
  return (
    table.reduce((sum, [from, rate], i) => {
      const to = table[i + 1]?.[0] ?? Infinity;
      return year > from ? sum + (Math.min(year, to) - from) * rate : sum;
    }, 0) / 12
  );
}
const incomeTax = (month: number) =>
  monthlyTax(HI_FEDERAL_2022, month) + monthlyTax(HI_STATE_2022, month);

export function hiWageTax(gross: number): number {
  return Math.min(gross, HI_WAGE_BASE) * 0.062 + gross * 0.0145 + incomeTax(gross);
}
/** § III.D.1: self-employment tax, then income tax after half of it. */
export function hiSelfTax(net: number): number {
  const earned = net * 0.9235;
  const self = Math.min(earned, HI_WAGE_BASE) * 0.153 + Math.max(0, earned - HI_WAGE_BASE) * 0.029;
  return self + incomeTax(net - self / 2);
}
/** Table of Incomes, net income column. */
export const hiNet = (gross: number) =>
  cents(Math.max(0, gross - hiWageTax(gross) - HI_FIGURES.reserve));

export function calculateHi(i: HiInputs) {
  const children = Math.max(1, Math.floor(i.children));
  const least = HI_FIGURES.minimum * children;

  /** Lines 1 to 3. */
  const gross = both((w) =>
    Math.max(
      0,
      pos(i[w].gross) + pos(i[w].selfEmployment) + pos(i[w].untaxed) - pos(i[w].spousalPaid),
    ),
  );
  const taxes = both((w) => hiWageTax(pos(i[w].gross)) + hiSelfTax(pos(i[w].selfEmployment)));
  const net = both((w) => cents(Math.max(0, gross[w] - taxes[w] - HI_FIGURES.reserve)));
  const combined = net.a + net.b;
  const percent = both((w) => (combined > 0 ? whole((net[w] / combined) * 100) : 0));

  /** Lines 4 to 13. */
  const base = HI_FIGURES.child * children;
  const paid = both((w) => pos(i[w].childCare) + pos(i[w].health));
  const costs = paid.a + paid.b;
  const need = base + costs;
  const solaIncome = both((w) => Math.max(0, gross[w] - HI_FIGURES.sola));
  const left = Math.max(0, solaIncome.a + solaIncome.b - need);
  const solaRate = Math.min(3, children) * 10;
  const sola = (left * solaRate) / 100;
  const total = need + sola;

  /** Line 14, with the minimum and maximum of §§ V.K and V.M. */
  const share = both((w) => (total * percent[w]) / 100);
  const bound = both((w) => (net[w] > least ? Math.min(net[w], Math.max(least, share[w])) : least));
  /** Line 17. Below zero means a parent already pays more than their share. */
  const owed = both((w) => whole(bound[w] - paid[w]));
  const pays = both((w) => Math.max(0, owed[w]));

  /** Lines 18 to 21: signed, positive when Parent B pays. */
  const equalOwed = both((w) => Math.max(least, owed[w]));
  const equalNet = ((equalOwed.b - equalOwed.a) * 6) / 12;
  const equal = Math.sign(equalNet) * whole(Math.abs(equalNet));

  const nightsB = Math.min(365, pos(i.nightsB));
  const fewer: Who = nightsB <= 182.5 ? "b" : "a";
  const nights = Math.min(nightsB, 365 - nightsB);
  const withA =
    i.splitA !== undefined && children > 1
      ? Math.min(children - 1, Math.max(1, Math.floor(i.splitA)))
      : undefined;

  let kind: "sole" | "extensive" | "equal" | "split" = "sole";
  /** Positive: Parent B pays. */
  let signed = fewer === "b" ? pays.b : -pays.a;
  let credit = 0;
  let split: Pair | undefined;
  if (withA !== undefined) {
    kind = "split";
    split = { a: (pays.a / children) * (children - withA), b: (pays.b / children) * withA };
    signed = split.b - split.a;
  } else if (nights >= 182.5) {
    kind = "equal";
    signed = equal;
  } else if (nights > HI_NIGHTS) {
    kind = "extensive";
    /** Lines 23 to 29, from the side of the parent with fewer nights. */
    const line24 = fewer === "b" ? equal : -equal;
    credit = ((pays[fewer] - line24) / 40) * (nights - HI_NIGHTS);
    const line29 = pays[fewer] - credit;
    signed = fewer === "b" ? line29 : -line29;
  }
  const support = whole(Math.abs(signed));
  const payer: Who = signed > 0 ? "b" : signed < 0 ? "a" : fewer;

  return {
    children,
    payer,
    payee: other(payer),
    gross,
    taxes,
    net,
    combined,
    percent,
    base,
    costs,
    need,
    left,
    solaRate,
    sola,
    total,
    share,
    bound,
    least,
    paid,
    owed,
    pays,
    equal: Math.abs(equal),
    equalPayer: (equal > 0 ? "b" : equal < 0 ? "a" : undefined) as Who | undefined,
    fewer,
    nights,
    kind,
    credit,
    split,
    withA,
    support,
    perChild: cents(support / children),
    /** The credits took a sole custody amount under $91 a child (§ V.M). */
    under: kind === "sole" && support < least,
  };
}
