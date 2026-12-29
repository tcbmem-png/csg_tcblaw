import { RI_SCHEDULE, RI_SHADED } from "./scale";

/**
 * Rhode Island Family Court Administrative Order 2023-02, effective July 1, 2023, following worksheet
 * FC-78 and the order's Exhibits 1 to 9. Monthly gross income. Line numbers are the worksheet's.
 */
export const RI_EFFECTIVE_DATE = "2023-07-01";
export const RI_BOTTOM = 1350;
export const RI_TOP = 40000;
/** The court's weeks in a month (Exhibit 1: $637.32 is $148.21 a week). */
export const RI_WEEKS = 4.3;

type Who = "a" | "b";
type Pair = Record<Who, number>;
export interface RiParent {
  gross?: number;
  /** 2a. */
  otherSupport?: number;
  /** 2b. What this parent pays to insure the children. */
  health?: number;
  /** 2c. Other children living with this parent. */
  otherChildren?: number;
  /** Work-related child care this parent pays, for lines 2d and 7. */
  childCare?: number;
  /** Line 3, only if the court allows it. */
  optional?: number;
}
export interface RiInputs {
  a: RiParent;
  b: RiParent;
  /** Who the children live with. "shared" is at least 49% of the time with each. */
  home: Who | "shared" | "split";
  children: number;
  /** Split only: how many of the children live with Parent A. */
  withA?: number;
  /** The children have state medical coverage. */
  stateMedical?: boolean;
  /** Use the credit rates printed in Exhibit 6(b), which federal law replaced from 2026. */
  oldCredit?: boolean;
}
const pos = (n: number | undefined) => Math.max(0, n ?? 0);
const cents = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
const both = <T>(f: (w: Who, o: Who) => T): Record<Who, T> => ({ a: f("a", "b"), b: f("b", "a") });

/** Line 6. Income always rounds up to the next $50. Over $40,000, Exhibit 9 scales the last row. */
export function riBasic(income: number, children: number): number {
  const n = Math.min(6, Math.max(1, Math.floor(children))) - 1;
  if (income > RI_TOP) {
    const ratio = Math.round((income / RI_TOP) * 100) / 100;
    return Math.round(RI_SCHEDULE[RI_SCHEDULE.length - 1][n] * ratio);
  }
  return RI_SCHEDULE[Math.max(0, Math.ceil((cents(income) - RI_BOTTOM) / 50))][n];
}

/** Exhibit 6(b): the federal child care credit, a year. 26 U.S.C. § 21(a)(2) for one filer from 2026. */
export function riCareCredit(gross: number, paid: number, children: number, old = false): number {
  const steps = (from: number) => Math.max(0, Math.ceil((gross - from) / 2000));
  const rate = old
    ? Math.max(20, 35 - steps(15000))
    : Math.max(20, Math.max(35, 50 - steps(15000)) - steps(75000));
  return (Math.min(paid, children > 1 ? 6000 : 3000) * rate) / 100;
}

/** Whole percents, as in every worksheet example. */
const wholeShare = (x: Pair): Pair => {
  const t = x.a + x.b;
  const a = t > 0 ? Math.round((x.a / t) * 100) : 50;
  return { a, b: 100 - a };
};

export function calculateRi(i: RiInputs) {
  const children = Math.min(6, Math.max(1, Math.floor(i.children)));
  const split = i.home === "split" && children > 1;
  const one = i.home === "a" || i.home === "b" ? i.home : null;
  const withA = split ? Math.min(children - 1, Math.max(1, Math.floor(i.withA ?? 1))) : children;
  const kids: Pair = split
    ? { a: withA, b: children - withA }
    : { a: one === "b" ? 0 : children, b: one === "a" ? 0 : children };
  const gross = both((w) => pos(i[w].gross));

  /** Line 12. With one home, 5% of the other parent's gross income, up to what coverage costs. */
  const payerIfOne: Who | null = one ? (one === "a" ? "b" : "a") : null;
  const cost = one ? pos(i[one].health) : 0;
  const five = payerIfOne ? cents(gross[payerIfOne] * 0.05) : 0;
  const cashMedical =
    !payerIfOne || pos(i[payerIfOne].health) > 0
      ? 0
      : i.stateMedical
        ? five
        : cost > 0
          ? Math.min(five, cost)
          : 0;
  /** 2b: a parent repaid for part of the premium takes off only the rest (Exhibit 3). */
  const medical = both((w) =>
    w === payerIfOne
      ? pos(i[w].health) + cashMedical
      : pos(i[w].health) - (i.stateMedical ? 0 : cashMedical),
  );
  /** 2c: half the schedule amount for those children at this parent's own income (Exhibit 5). */
  const others = both((w) =>
    pos(i[w].otherChildren) >= 1 && gross[w] > 0
      ? cents(riBasic(gross[w], pos(i[w].otherChildren)) / 2)
      : 0,
  );
  /** Exhibit 7: with split homes, the amount for all the children comes off, by where they live. */
  const all = split ? riBasic(gross.a + gross.b, children) : 0;
  const splitA = Math.round((all * kids.a) / children);
  const forSplit: Pair = split ? { a: splitA, b: all - splitA } : { a: 0, b: 0 };
  const beforeCare = both((w) =>
    pos(
      gross[w] - pos(i[w].otherSupport) - medical[w] - others[w] - pos(i[w].optional) - forSplit[w],
    ),
  );
  /** Line 7, whole dollars. Only a parent the children live with can claim the credit. */
  const care = both((w) => {
    const year = pos(i[w].childCare) * 12;
    const credit = kids[w] > 0 ? riCareCredit(gross[w] * 12, year, kids[w], i.oldCredit) : 0;
    return Math.round((year - credit) / 12);
  });
  const totalCare = care.a + care.b;
  const careShare = wholeShare(beforeCare);
  /** 2d. */
  const careOff = both((w) => Math.round((totalCare * careShare[w]) / 100));
  /** Line 4. */
  const adjusted = both((w) => cents(pos(beforeCare[w] - careOff[w])));
  const combined = cents(adjusted.a + adjusted.b);
  const high = combined > RI_TOP;
  /** Line 5. Exhibit 9 keeps the exact share. */
  const share: Pair = high ? both((w) => (adjusted[w] / combined) * 100) : wholeShare(adjusted);

  /** Line 6, for the children in each home. */
  const basic = both((w) => (kids[w] > 0 ? riBasic(combined, kids[w]) : 0));
  /** What each parent owes for the children in the other's home. */
  const owedBasic = both((w, o) => (basic[o] * share[w]) / 100);
  const owedCare = both((w, o) => (care[o] * share[w]) / 100);
  const owed = both((w) => cents(owedBasic[w] + owedCare[w]));
  const net = cents(owed.a - owed.b);
  const payer: Who = payerIfOne ?? (net >= 0 ? "a" : "b");
  const payee: Who = payer === "a" ? "b" : "a";
  /** Line 10. */
  const monthly = payer === "a" ? Math.max(0, net) : Math.max(0, cents(-net));
  /** Lines 11 to 13, each to the whole dollar. */
  const weekly = Math.round(monthly / RI_WEEKS);
  const weeklyMedical = Math.round(cashMedical / RI_WEEKS);
  return {
    payer,
    payee,
    kids,
    split,
    shared: i.home === "shared",
    gross,
    medical,
    others,
    forSplit,
    careOff,
    adjusted,
    combined,
    share,
    basic,
    care,
    owed,
    owedBasic,
    owedCare,
    monthly,
    cashMedical,
    support: cents(monthly + cashMedical),
    weekly,
    weeklyMedical,
    weeklyTotal: weekly + weeklyMedical,
    high,
    below: combined < RI_BOTTOM,
    shaded: combined <= RI_SHADED[Math.max(kids.a, kids.b) - 1],
  };
}
