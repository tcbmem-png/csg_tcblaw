/**
 * Idaho child support, Idaho R. Fam. Law P. 120: a percentage of both parents'
 * gross income, by the band, split by share. Custody follows the court's
 * worksheets, CAO FL 1-12 and 1-13.
 */

/** The rule's latest amendment, as printed on isc.idaho.gov on December 29, 2026. */
export const ID_EFFECTIVE_DATE = "2026-11-16";
/** Rule 120(i)(3)(B), (4)(A): both parents need more than this share of overnights. */
export const ID_SHARED_NIGHTS = 0.25 * 365;
/** Rule 120(i)(7): the schedule stops here, a year. */
export const ID_TOP = 440000;
/** Rule 120(c)(4): presumed least amount, a month for each child. */
export const ID_MINIMUM = 50;

/** Rule 120(i)(1). Width of each band of yearly income. */
export const ID_BANDS = [
  10000, 10000, 10000, 10000, 10000, 20000, 20000, 20000, 20000, 20000, 290000,
];
/** Percent of each band, for one to five children. */
export const ID_RATES = [
  [18, 17, 15, 14, 13, 12, 9, 6, 5, 5, 5],
  [26, 25, 23, 22, 20, 17, 13, 9, 8, 8, 8],
  [30, 29, 27, 26, 24, 20, 16, 12, 11, 11, 11],
  [33, 32, 30, 29, 27, 22, 18, 14, 13, 13, 13],
  [36, 35, 33, 32, 30, 24, 20, 16, 15, 15, 15],
];

const dollars = (n: number) => Math.floor(n + 0.5 + 1e-9);
const pos = (n: number | undefined) => Math.max(0, n ?? 0);

/** Rule 120(i)(1). Monthly amounts, each band to the nearest dollar as in the rule's example. */
export function idSchedule(monthly: number, numChildren: number): number {
  if (numChildren <= 0) return 0;
  const rates = ID_RATES[Math.min(5, numChildren) - 1];
  let left = pos(monthly) * 12;
  let sum = 0;
  ID_BANDS.forEach((width, i) => {
    const part = Math.min(left, width);
    left -= part;
    sum += dollars((part * rates[i]) / 1200);
  });
  return sum;
}

export interface IdParent {
  /** Gross monthly income, Rule 120(e). */
  gross?: number;
  /** Rule 120(f)(1)-(3): other support and spousal maintenance, monthly. */
  deductions?: number;
  /** Rule 120(f)(4): this parent's children from another relationship, at home. */
  otherChildren?: number;
  /** Rule 120(g)(1), (4): what this parent pays, monthly. */
  childCare?: number;
  insurance?: number;
}

export interface IdIncome {
  gross: number;
  deductions: number;
  /** For other children at home, from this parent's income alone. */
  otherChildren: number;
  net: number;
}

export function idIncome(p: IdParent): IdIncome {
  const gross = pos(p.gross);
  const deductions = pos(p.deductions);
  const otherChildren = idSchedule(gross, pos(p.otherChildren));
  return { gross, deductions, otherChildren, net: Math.max(0, gross - deductions - otherChildren) };
}

export interface IdInputs {
  a: IdParent;
  b: IdParent;
  /** Children who live mostly with one parent: 75 percent of the overnights or more. */
  withA: number;
  withB: number;
  /** Children who are with each parent more than 25 percent of the overnights. */
  shared: number;
  /** Overnights a year the shared children spend with Parent A. */
  nightsWithA: number;
}

export interface IdOutputs {
  a: IdIncome;
  b: IdIncome;
  children: number;
  combined: number;
  schedule: number;
  shareA: number;
  /** Before the smaller comes off. */
  owedByA: number;
  owedByB: number;
  offset: boolean;
  payer: "a" | "b" | null;
  /** The payer's share if every child lived with the other parent. */
  cap: number;
  capped: boolean;
  /** Raised to $50 a child. */
  minimum: boolean;
  support: number;
  /** Shared costs: above zero, Parent A owes Parent B. */
  costsFromA: number;
  overTop: boolean;
}

/** One schedule for every child: works out which side of 25 percent it falls on. */
export function idOneSchedule(children: number, nightsWithA: number) {
  const nights = Math.min(365, pos(nightsWithA));
  const shared = Math.min(nights, 365 - nights) > ID_SHARED_NIGHTS;
  return {
    withA: !shared && nights > 182.5 ? children : 0,
    withB: !shared && nights <= 182.5 ? children : 0,
    shared: shared ? children : 0,
    nightsWithA: nights,
  };
}

export function calculateId(i: IdInputs): IdOutputs {
  const a = idIncome(i.a);
  const b = idIncome(i.b);
  const combined = a.net + b.net;
  const children = i.withA + i.withB + i.shared;
  const schedule = idSchedule(combined, children);
  const shareA = combined > 0 ? a.net / combined : 0;
  const shareB = combined > 0 ? 1 - shareA : 0;

  // Rule 120(i)(6): an equal number in each home takes the 1.5 multiplier.
  const pairs = Math.min(i.withA, i.withB);
  const each = children > 0 ? schedule / children : 0;
  const time = Math.min(365, pos(i.nightsWithA)) / 365;
  const owedByA = shareA * each * (i.withB + pairs * 0.5 + i.shared * 1.5 * (1 - time));
  const owedByB = shareB * each * (i.withA + pairs * 0.5 + i.shared * 1.5 * time);

  const difference = Math.abs(owedByA - owedByB);
  let payer: IdOutputs["payer"] = difference < 0.5 ? null : owedByA > owedByB ? "a" : "b";
  const offset = i.shared > 0 || pairs > 0;
  const cap = schedule * (payer === "a" ? shareA : shareB);
  const capped = offset && payer !== null && difference > cap + 1e-9;
  let support = payer ? dollars(capped ? cap : difference) : 0;
  let minimum = false;
  if (!offset && children > 0 && combined > 0 && support < ID_MINIMUM * children) {
    support = ID_MINIMUM * children;
    minimum = true;
    payer = i.withB > 0 ? "a" : "b";
  }

  const costs = (p: IdParent) => pos(p.childCare) + pos(p.insurance);
  return {
    a,
    b,
    children,
    combined,
    schedule,
    shareA,
    owedByA,
    owedByB,
    offset,
    payer,
    cap,
    capped,
    minimum,
    support,
    costsFromA: costs(i.b) * shareA - costs(i.a) * shareB,
    overTop: combined * 12 > ID_TOP,
  };
}
