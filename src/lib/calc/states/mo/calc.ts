import { MO_SCHEDULE } from "./scale";

/**
 * Missouri Supreme Court Rule 88.01, Civil Procedure Form No. 14 and its directions, as updated December 30, 2025 and in
 * force January 1, 2026. Monthly, on gross income. Every entry is a whole dollar (Directions, In General A) and each
 * parent's share is kept to a tenth of a percent (line 4).
 */
export const MO_EFFECTIVE_DATE = "2026-01-01";

/** The most adjusted income the shaded, low-income part of the schedule covers, for one to six children. The line 11
 * credit also asks the parent receiving support to have more than this (line 11 caveat). */
export const MO_RESERVE = [1750, 2200, 2550, 2850, 3100, 3600];

/** Line 11: overnights a year with the parent paying support, and the credit. */
const TIME: [number, number][] = [
  [181, 34],
  [176, 33],
  [171, 32],
  [165, 31],
  [159, 30],
  [153, 29],
  [148, 28],
  [142, 27],
  [137, 25],
  [131, 23],
  [126, 20],
  [120, 17],
  [116, 15],
  [110, 13],
  [92, 10],
  [73, 9],
  [36, 6],
];
export const moTimePercent = (nights: number) => TIME.find(([from]) => nights >= from)?.[1] ?? 0;

/** Line 6a: the top of each income row and its percentage. */
const CARE_CREDIT: [number, number][] = [
  [1250, 35],
  [1416, 34],
  [1583, 33],
  [1750, 32],
  [1916, 31],
  [2083, 30],
  [2250, 29],
  [2416, 28],
  [2583, 27],
  [2750, 26],
  [2916, 25],
  [3083, 24],
  [3250, 23],
  [3416, 22],
  [3583, 21],
];

export interface MoParent {
  gross?: number;
  /** Current court-ordered maintenance, from anyone, received and paid. */
  maintenanceReceived?: number;
  maintenancePaid?: number;
  /** Support ordered for children not in this case. */
  otherSupport?: number;
  /** This parent's other children living with them, and support received for those children. */
  otherChildren?: number;
  otherChildrenSupport?: number;
  childCare?: number;
  insurance?: number;
  medical?: number;
  extra?: number;
}

export interface MoInputs {
  a: MoParent;
  b: MoParent;
  children: number;
  /** Overnights a year with Parent A; the rest are with Parent B. */
  nightsA: number;
  /** Children in paid care who are under 13, or disabled. All of them when left out. */
  childrenInCare?: number;
}
type Who = "a" | "b";
const other = (w: Who): Who => (w === "a" ? "b" : "a");
const pos = (n: number | undefined) => Math.max(0, n ?? 0);
/** Nearest dollar, 50 cents up. */
const dollar = (n: number) => Math.round(Number(n.toPrecision(12)));

/** Line 5: the nearest $50 row, $25 and $75 going up. */
const nearest = (income: number) => Math.round(income / 50) * 50;
export function moSchedule(income: number, children: number): number {
  if (children < 1) return 0;
  const row = Math.max(0, (nearest(Math.min(income, 40000)) - 1300) / 50);
  return MO_SCHEDULE[row][Math.min(children, 6) - 1];
}

/** The child care tax credit worksheet under line 6a. The table prints $74 for one child at 29%, where 29% of $250 is
 * $72.50; the worksheet says to multiply. */
export function moCareCredit(cost: number, gross: number, eligible: number): number {
  if (eligible < 1) return 0;
  const percent = CARE_CREDIT.find(([to]) => gross <= to)?.[1] ?? 20;
  return dollar((Math.min(cost, eligible > 1 ? 500 : 250) * percent) / 100);
}

function income(p: MoParent) {
  const gross = dollar(pos(p.gross));
  const atHome = Math.floor(pos(p.otherChildren));
  const homeCredit =
    atHome > 0 ? Math.max(0, moSchedule(gross, atHome) - dollar(pos(p.otherChildrenSupport))) : 0;
  const received = dollar(pos(p.maintenanceReceived));
  const orders = dollar(pos(p.otherSupport)) + dollar(pos(p.maintenancePaid));
  return {
    gross,
    received,
    orders,
    homeCredit,
    adjusted: Math.max(0, gross + received - orders - homeCredit),
  };
}

export function calculateMo(i: MoInputs) {
  const parents = { a: income(i.a), b: income(i.b) };
  const combined = parents.a.adjusted + parents.b.adjusted;
  const part = (n: number) => (combined > 0 ? Math.round((n / combined) * 1000) / 10 : 0);
  const share = { a: part(parents.a.adjusted), b: part(parents.b.adjusted) };
  const basic = moSchedule(combined, i.children);

  // Directions, In General C and D. "Substantially equal" has no number; the last row of the line 11 table starts at 181.
  const nightsA = Math.min(365, Math.max(0, i.nightsA));
  const nights = { a: nightsA, b: 365 - nightsA };
  const equal = Math.min(nights.a, nights.b) >= 181;
  const payer: Who = equal
    ? parents.a.gross > parents.b.gross
      ? "a"
      : "b"
    : nights.a < nights.b
      ? "a"
      : "b";
  const receiver = other(payer);

  // Lines 6 and 7. Only the receiving parent's child care is reduced for the tax credit.
  const cost = (w: Who) => {
    const p = i[w];
    const care = dollar(pos(p.childCare));
    const credit =
      w === receiver ? moCareCredit(care, parents[w].gross, i.childrenInCare ?? i.children) : 0;
    const rest = dollar(pos(p.insurance)) + dollar(pos(p.medical)) + dollar(pos(p.extra));
    return { care, credit, total: care - credit + rest };
  };
  const costs = { a: cost("a"), b: cost("b") };
  const extras = costs.a.total + costs.b.total;

  // Line 11 and its caveats.
  const limit = MO_RESERVE[Math.min(Math.max(i.children, 1), 6) - 1];
  const percent = moTimePercent(nights[payer]);
  const timeCredit = dollar((basic * percent) / 100);

  const mine = share[payer] / 100;
  const usual = dollar((basic + extras) * mine);
  /** Line 5: when the paying parent's own income falls in the shaded part, a second pass on that income alone. */
  const low = nearest(parents[payer].adjusted) <= limit;
  const ownBasic = moSchedule(parents[payer].adjusted, i.children);
  const lowAmount = dollar(ownBasic + extras * mine);
  const after = (line9: number, credit: number) => Math.max(0, line9 - costs[payer].total - credit);
  const support = (credit: number) =>
    low ? Math.min(after(usual, credit), after(lowAmount, credit)) : after(usual, credit);

  const receiverQualifies = parents[receiver].adjusted > limit;
  const timeAllowed = percent > 0 && receiverQualifies;
  const withoutTime = support(0);
  const withTime = support(timeCredit);
  /** Second paragraph of the caveat: the credit may still be given when support leaves the payer at or under the limit. */
  const timeMay =
    percent > 0 && !receiverQualifies && parents[payer].adjusted - withoutTime <= limit;

  return {
    parents,
    combined,
    share,
    basic,
    nights,
    equal,
    payer,
    costs,
    extras,
    usual,
    low,
    ownBasic,
    /** Line 9, from whichever calculation is lower. */
    line9: low ? Math.min(usual, lowAmount) : usual,
    usesLow: low && lowAmount < usual,
    limit,
    percent,
    timeCredit,
    timeAllowed,
    timeMay,
    withoutTime,
    withTime,
    support: timeAllowed ? withTime : withoutTime,
    /** Deviation, Comment A(3): past this a court decides. */
    aboveSchedule: combined > 40000,
  };
}
