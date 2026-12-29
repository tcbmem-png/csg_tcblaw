import { ME_TABLE } from "./scale";

/**
 * Maine child support, 19-A M.R.S. §§ 2001 to 2012, following worksheets FM-040 and FM-040A with the
 * table posted in 2023. Incomes are yearly. Support and costs are weekly.
 */
export const ME_EFFECTIVE_DATE = "2023-01-01";
export const ME_BOTTOM = 16800;
export const ME_TOP = 400000;
/** The table's shaded self-support reserve ends just below this income, by number of children. */
export const ME_RESERVE_ENDS = [21000, 25800, 30000, 33000, 36000, 40200] as const;

type Who = "a" | "b";
type Pair = Record<Who, number>;
export interface MeParent {
  /** Yearly gross income. */
  gross?: number;
  /** Yearly support this parent pays a former spouse under an earlier order. Line 4a. */
  spousalPaid?: number;
  /** Yearly support this parent pays for other children. Line 4b. */
  otherSupport?: number;
  /** Other children this parent must support who live with them. Line 6. */
  otherChildren?: number;
  /** Weekly costs for these children that this parent pays. Lines 10 to 12. */
  health?: number;
  childCare?: number;
  medical?: number;
}
export type MeCare = "a" | "b" | "equal" | "split";
export interface MeInputs {
  a: MeParent;
  b: MeParent;
  children: number;
  /** Who gives most of the care. */
  care: MeCare;
  /** Split homes: how many live with Parent A. */
  withA?: number;
}

const pos = (n: number | undefined) => Math.max(0, n ?? 0);
const other = (w: Who): Who => (w === "a" ? "b" : "a");
const both = (f: (w: Who) => number): Pair => ({ a: f("a"), b: f("b") });
/** The worksheet and the state's calculator use whole dollars. */
const whole = (n: number) => Math.floor(n + 0.5 + 1e-9);

/** Weekly amount for each child from the closest row, § 2006(1). Halfway takes the higher row. */
export function mePerChild(income: number, children: number): number {
  const x = pos(income);
  if (x < ME_BOTTOM) return 0;
  const row =
    x < 360000
      ? Math.floor((x - ME_BOTTOM) / 600 + 0.5)
      : 572 + Math.floor((Math.min(x, ME_TOP) - 360000) / 400 + 0.5);
  return ME_TABLE[Math.min(row, ME_TABLE.length - 1)][Math.min(6, Math.max(1, children)) - 1];
}

/** Line 5. */
const lineFive = (p: MeParent) => pos(pos(p.gross) - pos(p.spousalPaid) - pos(p.otherSupport));
/** Line 6: a year of the table's support for the other children, on this parent's income alone. */
export const meOtherChildren = (p: MeParent) => {
  const n = Math.min(6, Math.floor(pos(p.otherChildren)));
  return n > 0 ? mePerChild(lineFive(p), n) * n * 52 : 0;
};

/** Lines 3 to 14 with `payer` as the parent who is not the primary care provider. */
function worksheet(i: MeInputs, payer: Who, children: number, costs: number) {
  const home = other(payer);
  const five = lineFive(i[payer]);
  const forOthers = Math.min(five, meOtherChildren(i[payer]));
  const income = { [home]: lineFive(i[home]), [payer]: five - forOthers } as Pair;
  const combined = income.a + income.b;
  const paying = combined > 0 ? whole((income[payer] / combined) * 100) : 0;
  const percent = {
    [payer]: paying,
    [home]: combined > 0 ? 100 - paying : 0,
  } as Pair;
  const each = mePerChild(combined, children);
  const basic = each * children;
  const share = percent[payer] / 100;
  const total = basic + costs;
  const normal = whole(share * total);
  /**
   * § 2006(5)(C). The reserve looks at income "without adjustments". The 10% rule does not say so,
   * and the state's calculator applies it to income after line 6.
   */
  const poor = income[payer] < ME_BOTTOM;
  const reserved = !poor && five < ME_RESERVE_ENDS[children - 1];
  const reserveEach = reserved ? mePerChild(five, children) : 0;
  const tenPercent = Math.floor((income[payer] / 52) * 0.1);
  const lowered = poor
    ? tenPercent
    : reserved
      ? whole(reserveEach * children + share * costs)
      : undefined;
  /** Neither rule may raise the amount. */
  const owed = lowered === undefined ? normal : Math.min(normal, lowered);
  return {
    five,
    forOthers,
    income,
    combined,
    percent,
    each,
    basic,
    costs,
    total,
    share,
    normal,
    poor,
    reserved,
    reserveEach,
    lowered,
    owed,
  };
}

export function calculateMe(i: MeInputs) {
  const children = Math.min(6, Math.max(1, Math.floor(i.children)));
  const paid = both((w) => pos(i[w].health) + pos(i[w].childCare) + pos(i[w].medical));
  const costs = paid.a + paid.b;
  const base = { children, paid, costs };

  if (i.care === "split") {
    const withA = Math.min(children - 1, Math.max(1, Math.floor(i.withA ?? 1)));
    /** § 2006(5)(E): premiums and child care only, each household on its own count. */
    const shared = both((w) => pos(i[w].health) + pos(i[w].childCare));
    const byB = worksheet(i, "b", withA, shared.a);
    const byA = worksheet(i, "a", children - withA, shared.b);
    const payer: Who = byB.owed >= byA.owed ? "b" : "a";
    const [main, back] = payer === "b" ? [byB, byA] : [byA, byB];
    const support = main.owed - back.owed;
    return {
      ...base,
      kind: "split" as const,
      payer,
      payee: other(payer),
      ...main,
      withPayee: payer === "b" ? withA : children - withA,
      back: back.owed,
      own: 0,
      support,
      stateTool: undefined as number | undefined,
      high: main.combined > ME_TOP,
    };
  }

  if (i.care === "equal") {
    const five = both((w) => lineFive(i[w]));
    /** The parent with the higher income goes in the non-primary column. */
    const payer: Who = five.b >= five.a ? "b" : "a";
    const w = worksheet(i, payer, children, 0);
    const low = other(payer);
    const equalIncome = w.income.a === w.income.b;
    /** Lines 15 to 20. */
    const enhanced = w.basic * 1.5;
    const mine = whole((w.percent[payer] / 100) * enhanced);
    const theirs = whole((w.percent[low] / 100) * enhanced);
    const obligation = equalIncome ? 0 : Math.max(0, Math.min(w.owed, mine - theirs));
    /** Line 21: costs by share, whoever paid them. */
    const costShare = equalIncome ? 0.5 : w.share;
    const adjust = costShare * costs - paid[payer];
    const net = whole(obligation + adjust);
    const who: Who = net >= 0 ? payer : low;
    return {
      ...base,
      kind: "equal" as const,
      payer: who,
      payee: other(who),
      ...w,
      higher: payer,
      equalIncome,
      enhanced,
      mine,
      theirs,
      obligation,
      costShare,
      adjust,
      back: 0,
      own: 0,
      support: Math.abs(net),
      stateTool: undefined as number | undefined,
      high: w.combined > ME_TOP,
    };
  }

  const payer = other(i.care);
  const w = worksheet(i, payer, children, costs);
  /** Line 14: what this parent already pays directly comes off. */
  const own = paid[payer];
  const support = whole(Math.max(0, w.owed - own));
  return {
    ...base,
    kind: "primary" as const,
    payer,
    payee: i.care,
    ...w,
    back: 0,
    own,
    support,
    /** The state's calculator uses the low-income amount even where it is higher. */
    stateTool:
      w.lowered !== undefined && w.lowered > w.normal
        ? whole(Math.max(0, w.lowered - own))
        : undefined,
    high: w.combined > ME_TOP,
  };
}
