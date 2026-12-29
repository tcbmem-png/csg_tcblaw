import { CO_SCHEDULE, CO_TIME } from "./scale";

/**
 * Colorado child support, C.R.S. § 14-10-115 as amended by HB 25-1159 (effective March 1, 2026),
 * following the courts' worksheet JDF 1821 (December 1, 2026). Monthly amounts.
 */
export const CO_EFFECTIVE_DATE = "2026-03-01";
/** State minimum wage by start date. It changes each January. */
export const CO_MINIMUM_WAGE: readonly (readonly [string, number])[] = [
  ["2026-01-01", 15.16],
  ["2027-01-01", 15.71],
];
export const CO_TOP = 40000;
export const CO_LOW = 650;
/** § 14-10-115(7)(a)(III)(B). */
export const CO_REDUCED = [50, 70, 90, 110, 130, 150] as const;
/** § 14-10-115(7)(a)(V)(A). */
export const CO_ABOVE_RESERVE = [0.8, 0.85, 0.89, 0.92, 0.94, 0.95] as const;

type Who = "a" | "b";
type Pair = Record<Who, number>;
export interface CoParent {
  gross?: number;
  /** Maintenance paid to, or received from, someone who is not the other parent. Not taxed. */
  maintenancePaid?: number;
  maintenanceReceived?: number;
  /** Support this parent pays for other children. */
  otherSupport?: number;
  /** Other children living with this parent. */
  otherChildren?: number;
  childCare?: number;
  health?: number;
  medical?: number;
}
export interface CoInputs {
  a: CoParent;
  b: CoParent;
  children: number;
  /** Overnights a year with Parent B. If the children differ, the average (§ 14-10-115(8)(c)). */
  nightsB: number;
  /** Maintenance between these parents, not taxed. */
  maintenance?: number;
  maintenancePayer?: Who;
  /** ISO date that picks the minimum wage. */
  on?: string;
}

const pos = (n: number | undefined) => Math.max(0, n ?? 0);
const cents = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
const both = (f: (w: Who) => number): Pair => ({ a: f("a"), b: f("b") });
const other = (w: Who): Who => (w === "a" ? "b" : "a");
const kidsIndex = (n: number) => Math.min(6, Math.max(1, Math.floor(n))) - 1;

export function coWage(on = new Date().toISOString().slice(0, 10)): number {
  return CO_MINIMUM_WAGE.reduce(
    (found, [from, wage]) => (from <= on ? wage : found),
    CO_MINIMUM_WAGE[0][1],
  );
}
/** § 14-10-115(3)(g.5). */
export const coReserve = (wage: number) => (wage * 29 * 50) / 12;
/** § 14-10-115(7)(a)(IV): a full-time month at minimum wage. */
export const coFullTime = (wage: number) => (wage * 40 * 52) / 12;

/** Schedule amount, in between rows by interpolation, § 14-10-115(7)(a)(II). */
export function coSchedule(income: number, children: number): number {
  const c = kidsIndex(children);
  const x = Math.min(pos(income), CO_TOP) / 50;
  const row = Math.floor(x);
  const at = (i: number) => (i <= 0 ? 0 : CO_SCHEDULE[i - 1][c]);
  return row >= CO_SCHEDULE.length ? at(row) : at(row) + (x - row) * (at(row + 1) - at(row));
}
/** Parenting time credit, § 14-10-115(8)(h). Part nights from averaging are interpolated. */
export function coCredit(nights: number): number {
  const n = Math.min(365, pos(nights));
  const lo = Math.floor(n);
  if (lo === 365) return 1;
  return (CO_TIME[lo] + (n - lo) * (CO_TIME[lo + 1] - CO_TIME[lo])) / 100;
}

export function calculateCo(i: CoInputs) {
  const children = Math.min(6, Math.max(1, Math.floor(i.children)));
  const c = kidsIndex(children);
  const wage = coWage(i.on);
  const reserve = coReserve(wage);
  const fullTime = coFullTime(wage);

  /** Lines 1 to 1d, before maintenance between these parents. */
  const gross = both((w) => pos(i[w].gross) + 1.25 * pos(i[w].maintenanceReceived));
  const otherHome = both((w) => {
    const n = Math.floor(pos(i[w].otherChildren));
    return n > 0 ? 0.75 * coSchedule(gross[w], n) : 0;
  });
  const before = both(
    (w) => gross[w] - 1.25 * pos(i[w].maintenancePaid) - pos(i[w].otherSupport) - otherHome[w],
  );
  /** § 14-10-115(3)(a)(II), (5)(a)(I.5). */
  const factor = before.a + before.b <= 10000 ? 1.25 : 1.33;
  const between = pos(i.maintenance) * factor;
  const from = i.maintenancePayer ?? "b";
  const income = both((w) => pos(before[w] + (w === from ? -between : between)));
  const combined = income.a + income.b;
  const share = both((w) => (combined > 0 ? income[w] / combined : 0));
  const basic = coSchedule(combined, children);

  const nightsB = Math.min(365, pos(i.nightsB));
  const nights = { a: 365 - nightsB, b: nightsB };
  const credit = both((w) => coCredit(nights[w]));
  const costs = both((w) => pos(i[w].childCare) + pos(i[w].health) + pos(i[w].medical));
  const allCosts = costs.a + costs.b;

  /** Line 6. */
  const owedFirst = both((w) => pos((share[w] - credit[w]) * basic));
  /** Line 7: the low-income and self-support reserve test. */
  const room = both((w) => pos(income[w] - reserve) * CO_ABOVE_RESERVE[c]);
  const limit = both((w) =>
    income[w] <= reserve ? CO_REDUCED[c] : Math.max(CO_REDUCED[c], room[w]),
  );
  const owed = both((w) => Math.min(owedFirst[w], limit[w]));
  /** Lines 10 to 13. */
  const paidOver = both((w) => costs[w] - share[w] * allCosts);
  const net = owed.b - paidOver.b - owed.a;
  const payer: Who = net >= 0 && (net > 0 || credit.b <= credit.a) ? "b" : "a";
  const presumptive = Math.abs(net);

  /** § 14-10-115(7)(a)(III)(A), (C), (IV). */
  const mine = income[payer];
  const least = mine <= CO_LOW;
  const capRate = mine <= reserve ? 0.1 : mine <= fullTime ? 0.2 : undefined;
  const cap = capRate === undefined ? undefined : capRate * mine;
  let support = presumptive;
  /** The $10 gives way only when parenting time is what brings the amount under it. */
  const alone = Math.min(share[payer] * basic, limit[payer]) - paidOver[payer];
  if (least) support = presumptive < 10 && alone >= 10 ? presumptive : 10;
  else if (cap !== undefined) support = Math.min(presumptive, cap);

  return {
    children,
    payer,
    payee: other(payer),
    wage,
    reserve,
    otherHome,
    factor,
    between,
    income,
    combined,
    share,
    basic,
    nights,
    credit,
    costs,
    allCosts,
    owedFirst,
    limit,
    owed,
    lowered: owed[payer] < owedFirst[payer],
    /** The paying parent's share of the costs less what they already pay. */
    costShift: -paidOver[payer],
    presumptive,
    least,
    capRate,
    cap,
    capped: !least && cap !== undefined && cap < presumptive,
    support: cents(support),
    high: combined > CO_TOP,
  };
}
