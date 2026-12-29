/**
 * Arizona child support, Arizona Child Support Guidelines (A.R.S. § 25-320, appendix): both
 * parents' adjusted income on one schedule, less a set part of it for parenting time.
 * Rounding follows the court's own worksheet: shares to four places, the award to the dollar.
 */
import { AZ_SCHEDULE } from "./scale";

/** Guidelines effective this day; read December 29, 2026. */
export const AZ_EFFECTIVE_DATE = "2022-01-01";
/** Arizona's minimum wage from January 1, 2027. Changes each January 1. */
export const AZ_MINIMUM_WAGE = 15.65;
/** Section VIII.B: 80% of full-time minimum wage, a month. */
export const AZ_RESERVE = (0.8 * AZ_MINIMUM_WAGE * 40 * 52) / 12;
/** Section X.A.5: no award below the Support Clearinghouse's monthly fee. */
export const AZ_CLEARINGHOUSE_FEE = 8;
/** The schedule's first and last rows, combined, a month. */
export const AZ_FLOOR = 750;
export const AZ_TOP = 30000;
/** Section III.B: the added part for each child 12 or older. */
const OLDER = 0.1;
/** Section V.D: the fewest days, then the part of the basic amount. */
const TIME: [number, number][] = [
  [164, 0.5],
  [153, 0.4],
  [143, 0.325],
  [130, 0.25],
  [115, 0.2],
  [100, 0.175],
  [85, 0.15],
  [70, 0.1],
  [50, 0.075],
  [35, 0.05],
  [20, 0.025],
  [0, 0],
];

const exact = (n: number) => Number(n.toPrecision(13));
const cents = (n: number) => Math.round(exact(n * 100)) / 100;
const pos = (n: number | undefined) => Math.max(0, n ?? 0);
const count = (n: number | undefined) => Math.floor(pos(n));

/** Section III.A: the closest row; an exact middle goes up. */
export function azBasic(monthly: number, children: number): number {
  const n = Math.min(6, count(children));
  if (n < 1 || monthly < AZ_FLOOR) return 0;
  const row = Math.round(exact((monthly - AZ_FLOOR) / 50));
  return AZ_SCHEDULE[Math.min(AZ_SCHEDULE.length - 1, row)][n - 1];
}

/** Section V.D: the parenting time table. */
export const azTime = (days: number) => TIME.find(([from]) => Math.round(pos(days)) >= from)![1];

export interface AzParent {
  income?: number;
  maintenancePaid?: number;
  maintenanceReceived?: number;
  /** Court-ordered support for other children, actually paid. */
  support?: number;
  /** Other children living with this parent, with no support order. */
  otherChildren?: number;
  /** The children's medical, dental and vision insurance. */
  insurance?: number;
  childCare?: number;
  /** Education and extraordinary costs. */
  extra?: number;
}

export interface AzInputs {
  a: AzParent;
  b: AzParent;
  children: number;
  /** How many are 12 or older. */
  older: number;
  /** The parent with more time, or equal time. */
  more: "a" | "b" | "equal";
  /** Days a year with the other parent. */
  days: number;
}

export interface AzShare {
  otherChildren: number;
  adjusted: number;
  /** Share of the combined income, 0 to 1. */
  part: number;
  share: number;
  /** Costs this parent already pays. */
  paid: number;
}

export interface AzOutputs {
  a: AzShare;
  b: AzShare;
  combined: number;
  basic: number;
  older: number;
  total: number;
  /** The parent whose share is worked down to the award. */
  from: "a" | "b";
  timePart: number;
  timeOff: number;
  /** That parent's share, less time and costs. Below zero, the other parent pays. */
  result: number;
  payer: "a" | "b" | null;
  /** Before the reserve test. */
  presumed: number;
  /** What the paying parent has above the reserve. */
  room: number;
  reduced: boolean;
  belowFee: boolean;
  award: number;
  /** The award if the older-child amount stays out of the parenting time step. */
  otherReading: { payer: "a" | "b" | null; award: number };
  overTop: boolean;
}

function parent(p: AzParent) {
  const income = pos(p.income);
  const others = count(p.otherChildren);
  const otherChildren = others > 0 ? azBasic(income, others) : 0;
  const adjusted = pos(
    income + pos(p.maintenanceReceived) - pos(p.maintenancePaid) - pos(p.support) - otherChildren,
  );
  const paid = pos(p.insurance) + pos(p.childCare) + pos(p.extra);
  return { otherChildren, adjusted: cents(adjusted), paid };
}

export function calculateAz(i: AzInputs): AzOutputs {
  const children = count(i.children);
  const pa = parent(i.a);
  const pb = parent(i.b);
  const combined = cents(pa.adjusted + pb.adjusted);
  const basic = azBasic(combined, children);
  const older = children ? (Math.min(children, count(i.older)) / children) * OLDER * basic : 0;
  const total = basic + older + pa.paid + pb.paid;
  const split = (p: typeof pa): AzShare => {
    const part = combined > 0 ? Math.round(exact((p.adjusted / combined) * 10000)) / 10000 : 0;
    return { ...p, part, share: cents(total * part) };
  };
  const a = split(pa);
  const b = split(pb);

  const equal = i.more === "equal";
  const from: "a" | "b" = equal
    ? b.adjusted > a.adjusted
      ? "b"
      : "a"
    : i.more === "a"
      ? "b"
      : "a";
  const to = from === "a" ? "b" : "a";
  const mine = from === "a" ? a : b;
  const timePart = equal ? 0.5 : azTime(i.days);

  const finish = (timeOff: number) => {
    const result = cents(mine.share - timeOff - mine.paid);
    const who = result > 0 ? from : to;
    const presumed = basic > 0 || total > 0 ? Math.abs(result) : 0;
    const room = pos((who === "a" ? a : b).adjusted - AZ_RESERVE);
    const kept = Math.min(presumed, room);
    const belowFee = presumed > 0 && kept < AZ_CLEARINGHOUSE_FEE;
    const award = belowFee ? 0 : Math.round(exact(kept));
    const payer = presumed > 0 ? who : null;
    return { result, payer, presumed, room, reduced: kept < presumed, belowFee, award };
  };
  // Section V.D multiplies the basic amount. The court's worksheet, and the example in Section
  // X.A.2.a.i, multiply the basic amount with the older-child amount added.
  const timeOff = (basic + older) * timePart;
  const other = finish(basic * timePart);
  return {
    a,
    b,
    combined,
    basic,
    older,
    total,
    from,
    timePart,
    timeOff,
    ...finish(timeOff),
    otherReading: { payer: other.payer, award: other.award },
    overTop: combined > AZ_TOP,
  };
}
