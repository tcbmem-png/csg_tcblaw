import { WV_SCHEDULE } from "./scale";

/**
 * West Virginia Code §§ 48-13-101 to 48-13-702, with the table and worksheets of 2023 (S.B. 573 and H.B. 112). Monthly, on
 * gross income. The Code names no rounding, so the amounts are kept whole and shown to the dollar.
 */
export const WV_EFFECTIVE_DATE = "2023-08-08";
/** § 48-13-404: under this adjusted income the paying parent gets a second calculation. */
export const WV_LOW_INCOME = 2600;
export const WV_RESERVE = 997;
export const WV_MINIMUM = 50;
/** § 48-13-601: no tax credit is taken off child care below these gross incomes, for one to six children. */
export const WV_CARE_INCOME = [1150, 1550, 1750, 1950, 2150, 2350];
/** § 48-13-303: what the court may add for each dollar over $35,000. */
const OVER = [0.088, 0.129, 0.153, 0.169, 0.183, 0.196];

export interface WvParent {
  /** Without overtime. */
  gross?: number;
  /** Average overtime a month. Half counts (§ 48-1-228(b)(6)). */
  overtime?: number;
  otherSupport?: number;
  maintenancePaid?: number;
  studentLoan?: number;
  otherChildren?: number;
  childCare?: number;
  insurance?: number;
  medical?: number;
  extra?: number;
}
export interface WvInputs {
  a: WvParent;
  b: WvParent;
  children: number;
  nightsA: number;
}
type Who = "a" | "b";
const other = (w: Who): Who => (w === "a" ? "b" : "a");
const pos = (n: number | undefined) => Math.max(0, n ?? 0);
const col = (children: number) => Math.min(Math.max(children, 1), 6) - 1;

/** The nearest $50 row. The Code does not say how to read between rows. */
export function wvTable(income: number, children: number): number {
  if (children < 1) return 0;
  if (income < 550) return WV_MINIMUM;
  return WV_SCHEDULE[Math.round((Math.min(income, 35000) - 550) / 50)][col(children)];
}

function income(p: WvParent) {
  const gross = pos(p.gross);
  const overtime = pos(p.overtime) / 2;
  const total = gross + overtime;
  const home = Math.floor(pos(p.otherChildren));
  /** § 48-1-202(b): three quarters of the table amount on this parent's income alone. */
  const dependents = home > 0 ? 0.75 * wvTable(total, home) : 0;
  const loan = Math.min(pos(p.studentLoan), total / 4);
  return {
    gross: total,
    dependents,
    loan,
    adjusted: Math.max(0, total - pos(p.otherSupport) - pos(p.maintenancePaid) - dependents - loan),
  };
}

export function calculateWv(i: WvInputs) {
  const parents = { a: income(i.a), b: income(i.b) };
  const combined = parents.a.adjusted + parents.b.adjusted;
  const share = {
    a: combined > 0 ? parents.a.adjusted / combined : 0,
    b: combined > 0 ? parents.b.adjusted / combined : 0,
  };
  const nightsA = Math.min(365, Math.max(0, i.nightsA));
  const nights = { a: nightsA, b: 365 - nightsA };
  /** § 48-13-501: more than 127 days with each parent. */
  const extended = Math.min(nights.a, nights.b) > 127;

  const cost = (w: Who) => {
    const care = pos(i[w].childCare);
    const credit = parents[w].gross < WV_CARE_INCOME[col(i.children)] ? 0 : care / 4;
    return {
      credit,
      total: care - credit + pos(i[w].insurance) + pos(i[w].medical) + pos(i[w].extra),
    };
  };
  const costs = { a: cost("a"), b: cost("b") };
  const extras = costs.a.total + costs.b.total;
  const credits = costs.a.credit + costs.b.credit;

  function run(basic: number) {
    if (extended) {
      const owes = (w: Who) => basic * 1.6 * share[w] * (nights[other(w)] / 365);
      const own = { a: owes("a"), b: owes("b") };
      /** Lines 14 and 15: only one parent can come up short of their share of the costs. */
      const short = extras * share.a - costs.a.total;
      const net = own.a - own.b + short;
      const payer: Who = net === 0 ? (own.a >= own.b ? "a" : "b") : net > 0 ? "a" : "b";
      return { payer, own, short, line9: Math.abs(net) };
    }
    const payer: Who = nights.a < nights.b ? "a" : "b";
    return {
      payer,
      own: { a: 0, b: 0 },
      short: 0,
      line9: Math.max(0, (basic + extras) * share[payer] - costs[payer].total),
    };
  }

  const basic = wvTable(combined, i.children);
  const main = run(basic);
  const adjusted = parents[main.payer].adjusted;
  const low = !extended && adjusted < WV_LOW_INCOME;
  const available = Math.max(WV_MINIMUM, adjusted * 0.8 - WV_RESERVE);
  const above = combined > 35000;

  return {
    parents,
    combined,
    share,
    nights,
    extended,
    costs,
    extras,
    credits,
    basic,
    ...main,
    low,
    available,
    lowApplies: low && available < main.line9,
    support: low ? Math.min(main.line9, available) : main.line9,
    /** The table's lowest row is $550; under it a court may choose another amount (§ 48-13-302). */
    below: combined < 550,
    above,
    higher: above ? run(basic + (combined - 35000) * OVER[col(i.children)]).line9 : 0,
  };
}
