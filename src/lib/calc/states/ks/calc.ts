import { KS_SCHEDULE } from "./scale";

/**
 * Kansas Child Support Guidelines, Administrative Order 2025-RL-121, effective July 1, 2025. Monthly, on gross income.
 * Dollars and tenths of a percent (VI.J.2).
 */
export const KS_EFFECTIVE_DATE = "2025-07-01";

/** The poverty level printed on each schedule, for one to six children. Under it, counting children from another family is up to
 * the court (IV.F). */
export const KS_SCHEDULE_POVERTY = [2100, 2500, 2950, 3400, 3800, 4250];

/** VI.G: the federal poverty guideline for one person, a month. 2026: $15,960 a year. Changes each January. */
export const KS_POVERTY_ONE = 1330;

/** Appendix II, last page of each schedule: income to the 0.6386 power times this, for a child 12 to 18. */
const EXTENDED = [4.8982, 3.5596, 3.0359, 2.6015, 2.3175, 2.1083];
const AGE_FACTOR = [0.84, 0.94, 1];

export type AgeCounts = [number, number, number];
type Who = "a" | "b";
const other = (w: Who): Who => (w === "a" ? "b" : "a");
const pos = (n: number | undefined) => Math.max(0, n ?? 0);
const dollar = (n: number) => Math.round(Number(n.toPrecision(12)));

export interface KsParent {
  gross?: number;
  /** Self-employment income after reasonable business expenses (line B.3). */
  business?: number;
  otherSupport?: number;
  maintenancePaid?: number;
  maintenanceReceived?: number;
  insurance?: number;
  /** After any tax credit (IV.J). */
  childCare?: number;
  /** Other children living with this parent whom they must support, and who have no order of their own (IV.F). */
  otherChildren?: number;
}
export interface KsInputs {
  a: KsParent;
  b: KsParent;
  /** Children 0 to 5, 6 to 11 and 12 to 18, by nearest birthday (IV.D.2). */
  ages: AgeCounts;
  nightsA: number;
  /** Equal time only: who buys clothing, school and activities. Shared needs a written plan (VI.E). */
  direct?: "shared" | Who;
}

/** The nearest schedule row (VI.J.2). The rows are $50 apart to $2,000 and $100 apart to $18,000. */
export function ksRow(income: number): number {
  const n = Math.min(income, 18000);
  if (n < 25) return -1;
  return n < 2050 ? Math.min(Math.round(n / 50), 40) - 1 : Math.round((n - 2000) / 100) + 39;
}

/** Line D.4: the amount for each child, by age, from the schedule for this many children. */
export function ksGross(income: number, ages: AgeCounts, family: number): number {
  const row = ksRow(income);
  if (row < 0 || family < 1) return 0;
  const line = KS_SCHEDULE[Math.min(family, 6) - 1][row];
  return ages.reduce((sum, n, i) => sum + n * line[i], 0);
}

/** Past $18,000 the court may use this instead of the last row (IV.G). */
export function ksExtended(income: number, ages: AgeCounts, family: number): number {
  const oldest = income ** 0.6386 * EXTENDED[Math.min(family, 6) - 1];
  return ages.reduce((sum, n, i) => sum + n * dollar(oldest * AGE_FACTOR[i]), 0);
}

/** IV.H.2: whole percent of the child's time with the paying parent. */
export const ksTimePercent = (percent: number) =>
  percent >= 45 ? 30 : percent >= 40 ? 20 : percent >= 35 ? 10 : 0;

/** VI.F.3: what the parent who does not buy the children's things adds. */
export const ksDirectPercent = (income: number) => (income <= 4690 ? 7 : income < 8125 ? 10.5 : 15);

const income = (p: KsParent) =>
  Math.max(
    0,
    dollar(
      pos(p.gross) +
        pos(p.business) -
        pos(p.otherSupport) -
        pos(p.maintenancePaid) +
        pos(p.maintenanceReceived),
    ),
  );

export function calculateKs(i: KsInputs) {
  const own = { a: income(i.a), b: income(i.b) };
  const combined = own.a + own.b;
  const part = (n: number) => (combined > 0 ? Math.round((n / combined) * 1000) / 10 : 0);
  const share = { a: part(own.a), b: part(own.b) };
  const children = i.ages[0] + i.ages[1] + i.ages[2];
  const nightsA = Math.min(365, Math.max(0, i.nightsA));
  const nights = { a: nightsA, b: 365 - nightsA };
  const equal = Math.min(nights.a, nights.b) >= 182;
  const direct = i.direct ?? "shared";

  const extra = (w: Who, key: "insurance" | "childCare") => dollar(pos(i[w][key]));
  const insurance = extra("a", "insurance") + extra("b", "insurance");
  const childCare = extra("a", "childCare") + extra("b", "childCare");
  /** Lines F.2 and G.2 less line I.1: this parent's share of both costs, less what they pay themselves. */
  const costs = (w: Who) =>
    dollar((insurance * share[w]) / 100) +
    dollar((childCare * share[w]) / 100) -
    extra(w, "insurance") -
    extra(w, "childCare");

  function run(gross: number) {
    const mine = { a: dollar((gross * share.a) / 100), b: dollar((gross * share.b) / 100) };
    if (equal) {
      // VI.E.3 and VI.F.3. The difference between the two columns is what moves.
      const higher: Who = mine.a >= mine.b ? "a" : "b";
      const half = dollar(Math.abs(mine.a - mine.b) / 2);
      const rate = ksDirectPercent(combined);
      const add = direct === "shared" ? 0 : dollar((gross * rate) / 100);
      const toB =
        (higher === "a" ? half : -half) +
        (direct === "b" ? add : direct === "a" ? -add : 0) +
        costs("a");
      const payer: Who = toB === 0 ? higher : toB > 0 ? "a" : "b";
      return {
        gross,
        mine,
        payer,
        higher,
        half,
        rate,
        add,
        cut: 0,
        percent: 0,
        support: Math.abs(toB),
        adjusted: Math.abs(toB),
      };
    }
    const payer: Who = nights.a < nights.b ? "a" : "b";
    const percent = ksTimePercent(Math.floor((nights[payer] / 365) * 100));
    const cut = dollar((mine[payer] * percent) / 100);
    const base = mine[payer] + costs(payer);
    return {
      gross,
      mine,
      payer,
      higher: payer,
      half: 0,
      rate: 0,
      add: 0,
      cut,
      percent,
      support: Math.max(0, base),
      adjusted: Math.max(0, base - cut),
    };
  }

  const plain = run(ksGross(combined, i.ages, children));
  const payer = plain.payer;
  // IV.F. A defense for either parent when time is shared, so only the paying parent's children are counted.
  const more = Math.floor(pos(i[payer].otherChildren));
  const family = children + more;
  const main = more > 0 ? run(ksGross(combined, i.ages, family)) : plain;
  const above = combined > 18000;
  const available = Math.max(0, own[payer] - KS_POVERTY_ONE);

  return {
    own,
    combined,
    share,
    children,
    nights,
    equal,
    direct,
    insurance,
    childCare,
    ...main,
    receiver: other(main.payer),
    costs: costs(main.payer),
    family,
    more,
    withoutMore: plain.support,
    /** IV.F: under the schedule's poverty level the court need not count them. */
    moreIsUpToCourt:
      more > 0 && combined < KS_SCHEDULE_POVERTY[Math.min(Math.max(family, 1), 6) - 1],
    above,
    extended: above ? run(ksExtended(combined, i.ages, family)).support : 0,
    available,
    /** VI.G: support is more than this parent has over the poverty guideline, so the court sets it. */
    overAbility: main.support > available,
  };
}
