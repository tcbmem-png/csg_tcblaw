import { OK_SCHEDULE } from "./scale";

/**
 * Oklahoma Child Support Guidelines, 43 O.S. §§ 118 to 119, line by line on the state's Child Support Computation form
 * (03EN025E) and its own spreadsheet (May 1, 2025). Monthly, on gross income.
 *
 * YEARLY: OK_CASH.incomes changes when the state posts a new cash medical table, usually in May.
 */
export const OK_EFFECTIVE_DATE = "2025-05-01";

export const OK_CASH = {
  /** For each child without insurance (OAC 340:25-5-168). */
  perChild: 115,
  /** 300% of the 2025 federal poverty figures, by number of children. At or under: no cash medical support. */
  incomes: [5288, 6663, 8038, 9413, 10788, 12163, 13538],
  eachMore: 1375,
};

export interface OkParent {
  /** All gross income a month, with self-employment in it. */
  gross?: number;
  selfEmployment?: number;
  /** Social Security or veterans' benefits the children get because this parent is retired or disabled. */
  childBenefits?: number;
  /** Paid under orders: alimony from an earlier case, marital debt, support for children living elsewhere. */
  alimony?: number;
  debt?: number;
  otherSupport?: number;
  /** This parent's other children at home. */
  otherChildren?: number;
  childCare?: number;
  insurance?: number;
  medical?: number;
  travel?: number;
}

export interface OkInputs {
  a: OkParent;
  b: OkParent;
  children: number;
  /** Overnights a year with Parent A; the rest are with Parent B. */
  nightsA: number;
  /** Children in this case without health insurance, and who applied if they are on SoonerCare. */
  uninsured?: number;
  soonerCare?: "a" | "b" | "other";
}
type Who = "a" | "b";
const other = (w: Who): Who => (w === "a" ? "b" : "a");

const pos = (n: number | undefined) => Math.max(0, n ?? 0);
const round = (n: number, places: number) => {
  const p = 10 ** places;
  return (Math.sign(n) * Math.round(Number((Math.abs(n) * p).toPrecision(14)))) / p;
};
const cents = (n: number) => round(n, 2);

/** The row at or just under the income. The schedule stops at $15,000 and six children. */
export function okSchedule(income: number, children: number): number {
  if (children < 1) return 0;
  const row = income < 600 ? 0 : 1 + Math.floor((Math.min(income, 15000) - 600) / 50);
  return OK_SCHEDULE[row][Math.min(children, 6) - 1];
}

/** 43 O.S. § 118E: by the overnights of the parent with fewer. */
export function okFactor(fewest: number): number {
  if (fewest < 121) return 0;
  if (fewest < 132) return 2;
  return fewest < 144 ? 1.75 : 1.5;
}

export const okCashLimit = (children: number) =>
  OK_CASH.incomes[Math.min(children, 7) - 1] + Math.max(0, children - 7) * OK_CASH.eachMore;

function income(p: OkParent) {
  const gross = pos(p.gross);
  const selfTax = cents(Math.min(pos(p.selfEmployment), gross) * 0.0765);
  const line2 = gross - selfTax;
  const atHome = Math.floor(pos(p.otherChildren));
  const homeCredit = atHome > 0 ? okSchedule(line2, atHome) * 0.75 : 0;
  const orders = pos(p.alimony) + pos(p.debt) + pos(p.otherSupport);
  const adjusted = Math.max(0, line2 + pos(p.childBenefits) - orders - homeCredit);
  return { gross, selfTax, line2, homeCredit, orders, adjusted };
}

export function calculateOk(i: OkInputs) {
  const parents = { a: income(i.a), b: income(i.b) };
  const combined = parents.a.adjusted + parents.b.adjusted;
  const part = (n: number) => (combined > 0 ? round(n / combined, 7) : 0);
  const share = { a: part(parents.a.adjusted), b: part(parents.b.adjusted) };
  const schedule = okSchedule(combined, i.children);
  const base = { a: cents(schedule * share.a), b: cents(schedule * share.b) };

  // Lines 6 and 7.
  const nightsA = Math.min(365, Math.max(0, i.nightsA));
  const nights = { a: nightsA, b: 365 - nightsA };
  const factor = okFactor(Math.min(nights.a, nights.b));
  const half = Math.min(nights.a, nights.b) >= 182;
  const time = {
    a: half ? 0.5 : round(nights.a / 365, 7),
    b: half ? 0.5 : round(nights.b / 365, 7),
  };
  const owes = (w: Who) => cents(cents(schedule * factor * share[w]) * time[other(w)]);
  const adjusted = (w: Who) => {
    if (nights[w] > 205) return 0;
    if (!factor) return base[w];
    return Math.min(base[w], Math.max(0, cents(owes(w) - owes(other(w)))));
  };
  const line7 = { a: adjusted("a"), b: adjusted("b") };

  /** What a parent pays or gets back for a cost both share: their part of the total, less what they already pay. */
  const cost = (key: "childCare" | "insurance" | "medical" | "travel", w: Who) => {
    const total = pos(i.a[key]) + pos(i.b[key]);
    return cents(cents(total * share[w]) - pos(i[w][key]));
  };
  const uninsured = Math.min(Math.floor(pos(i.uninsured)), i.children);

  const side = (w: Who) => {
    const care = cost("childCare", w);
    const insurance = cost("insurance", w);
    const travel = cost("travel", w);
    const medical = cost("medical", w);
    const before = line7[w] + care + insurance + travel;
    const benefits = pos(i[w].childBenefits);
    const line18 = cents(before - benefits);
    // Lines 19 to 23.
    const limit = okCashLimit(i.children);
    const wanted = parents[w].line2 > limit ? uninsured * OK_CASH.perChild * share[w] : 0;
    const most = parents[w].line2 * 0.05;
    const cash =
      i.soonerCare === w ? 0 : insurance + wanted > most ? Math.max(0, most - insurance) : wanted;
    // Line 24.
    const support = Math.max(0, medical > 0 ? line18 : line18 + medical);
    const rest = line18 > 0 ? line18 - medical : line18 + medical;
    const cashPart = rest > 0 ? cash : Math.max(0, cash + rest);
    const medicalPart = line18 > 0 ? Math.max(0, medical) : Math.max(0, line18 + medical);
    return {
      care,
      insurance,
      travel,
      medical,
      benefits,
      line18,
      cash,
      support,
      cashPart,
      medicalPart,
      total: support + cashPart + medicalPart,
    };
  };
  const sides = { a: side("a"), b: side("b") };
  // The form asks who pays. With shared time it is the parent line 7 charges; otherwise the one with fewer overnights.
  const payer: Who =
    line7.a > 0 && line7.b === 0
      ? "a"
      : line7.b > 0 && line7.a === 0
        ? "b"
        : nights.a < nights.b
          ? "a"
          : "b";
  return {
    parents,
    combined,
    share,
    schedule,
    base,
    nights,
    factor,
    line7,
    sides,
    payer,
    support: sides[payer].total,
    /** § 119(B), (C): past the schedule, a court decides what to add. */
    aboveSchedule: combined > 15000 || i.children > 6,
  };
}
