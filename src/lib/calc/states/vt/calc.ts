import { VT_INTACT, VT_SHARED, VT_SOLE } from "./scale";

/**
 * Vermont child support, 15 V.S.A. §§ 650 to 663, following worksheets OCS 131A (sole and split
 * custody) and OCS 131C (shared custody) with the tables updated January 2, 2024. Monthly amounts.
 */
export const VT_EFFECTIVE_DATE = "2024-01-02";
/** 120% of the federal poverty guideline, § 653(7). Changes each February. */
export const VT_RESERVE = 1596;
/** OCS reference sheet, January 1, 2026. Changes each January. */
export const VT_FICA = 0.0765;
export const VT_FICA_MOST = 1176.19;
export const VT_FICA_WAGES = 15375;
export const VT_TOP = 30025;
export const VT_BOTTOM = 625;

type Who = "a" | "b";
type Pair = Record<Who, number>;
export interface VtParent {
  /** Wages and other taxed income. */
  gross?: number;
  selfEmployment?: number;
  untaxed?: number;
  /** Court-ordered spousal support this parent pays. */
  spousalPaid?: number;
  /** 3a. */
  otherSupport?: number;
  /** 3b. */
  health?: number;
  /** 4a. */
  otherChildren?: number;
  /** Child care, extraordinary medical and school costs this parent pays. */
  costs?: number;
}
export interface VtInputs {
  a: VtParent;
  b: VtParent;
  children: number;
  /** Percent of nights with Parent B. Ignored for split homes. */
  percentB: number;
  /** Split homes: how many of the children live with Parent A. */
  splitA?: number;
  reserve?: number;
}
const pos = (n: number | undefined) => Math.max(0, n ?? 0);
const cents = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
const both = (f: (w: Who) => number): Pair => ({ a: f("a"), b: f("b") });
const other = (w: Who): Who => (w === "a" ? "b" : "a");

/** After-tax income from the state's table. Past the last row, the last $1,000's rate carries on. */
export function vtAfterTax(gross: number, table: "sole" | "shared", column: number): number {
  const t = table === "sole" ? VT_SOLE : VT_SHARED;
  const x = cents(gross);
  if (x <= 0) return 0;
  const last = t.length - 1;
  if (x >= VT_TOP) {
    const slope = (t[last][column] - t[last - 20][column]) / 1000;
    return Math.round(t[last][column] + slope * (x - (VT_TOP - 25)));
  }
  return t[Math.max(1, Math.floor((x - 25) / 50) + 1)][column];
}
/** The expenditure table. Nothing below $625; past the end, its last row. */
export function vtExpenditure(available: number, children: number): number {
  const x = cents(available);
  if (x < VT_BOTTOM || children < 1) return 0;
  const row = Math.min(VT_INTACT.length - 1, Math.floor((x - VT_BOTTOM) / 50));
  return VT_INTACT[row][Math.min(6, children) - 1];
}
/** Partial Shared Costs Table, § 657(b): 25% to 30% of the time. */
export function vtPartial(percent: number): number {
  return percent >= 25 && percent < 30 ? (30 - Math.floor(percent)) * 0.02 : 0;
}

/** The green worksheet. */
export function vtSelfEmployment(wages: number, self: number): number {
  if (self <= 0 || wages >= VT_FICA_WAGES) return 0;
  if (wages <= 0) return Math.min(self * VT_FICA, VT_FICA_MOST);
  return Math.min(self, VT_FICA_WAGES - wages) * VT_FICA;
}

function income(p: VtParent, table: "sole" | "shared", column: number) {
  const wages = pos(p.gross);
  const self = pos(p.selfEmployment);
  const selfOff = vtSelfEmployment(wages, self);
  const spousal = pos(p.spousalPaid);
  const taxed = pos(wages + self - selfOff - spousal);
  const afterTax = vtAfterTax(taxed, table, column) + pos(p.untaxed);
  const more = (selfOff + Math.min(spousal, VT_FICA_WAGES)) * VT_FICA;
  /** Line 4. */
  const unadjusted = pos(afterTax - pos(p.otherSupport) - pos(p.health) - more);
  const dependents = vtExpenditure(unadjusted, pos(p.otherChildren));
  /** Line 5. */
  return { afterTax, unadjusted, dependents, available: pos(unadjusted - dependents) };
}

/** Worksheet 131A: `payer` owes for `children` who live with the other parent. */
function sole(i: VtInputs, payer: Who, children: number, costs: number) {
  const home = other(payer);
  const lines = {
    [home]: income(i[home], "sole", Math.min(6, children) - 1),
    [payer]: income(i[payer], "sole", 6),
  } as Record<Who, ReturnType<typeof income>>;
  const combined = lines.a.available + lines.b.available;
  const share = both((w) => (combined > 0 ? lines[w].available / combined : 0));
  const table = vtExpenditure(combined, children);
  const total = table + costs;
  const owed = share[payer] * total;
  const left = lines[payer].unadjusted - (i.reserve ?? VT_RESERVE);
  return { lines, combined, share, table, total, owed, left, payable: Math.min(owed, pos(left)) };
}

function finish<T extends { payer: Who; support: number; left: number; combined: number }>(r: T) {
  return {
    ...r,
    payee: other(r.payer),
    support: cents(r.support),
    /** § 656(b): the court sets a nominal amount. */
    low: r.left < 50,
    high: r.combined >= VT_TOP,
    below: r.combined < VT_BOTTOM,
  };
}

export function calculateVt(i: VtInputs) {
  const children = Math.min(6, Math.max(1, Math.floor(i.children)));
  const costs = both((w) => pos(i[w].costs));
  const allCosts = costs.a + costs.b;
  const base = { children, costs: allCosts, reserve: i.reserve ?? VT_RESERVE };

  if (i.splitA && i.splitA > 0 && i.splitA < children) {
    const withA = Math.floor(i.splitA);
    /** § 657(e): one sheet for each home, and the smaller comes off the larger. */
    const byB = sole(i, "b", withA, costs.a);
    const byA = sole(i, "a", children - withA, costs.b);
    const payer: Who = byB.payable >= byA.payable ? "b" : "a";
    const [main, back] = payer === "b" ? [byB, byA] : [byA, byB];
    return finish({
      ...base,
      kind: "split" as const,
      payer,
      minor: payer,
      percent: 0,
      ...main,
      before: main.owed,
      credit: 0,
      partial: 0,
      back: back.payable,
      cap: undefined,
      raw: main.payable - back.payable,
      support: main.payable - back.payable,
    });
  }

  const percentB = Math.min(100, pos(i.percentB));
  const grossOf = (w: Who) => pos(i[w].gross) + pos(i[w].selfEmployment) + pos(i[w].untaxed);
  /** Form 131C: with equal time, the parent with less gross income takes the "Parent A" column. */
  const minor: Who =
    percentB === 50 ? (grossOf("a") > grossOf("b") ? "a" : "b") : percentB > 50 ? "a" : "b";
  const percent = minor === "b" ? percentB : 100 - percentB;

  if (percent < 25) {
    const s = sole(i, minor, children, allCosts);
    const low = s.left < 50;
    return finish({
      ...base,
      kind: "sole" as const,
      payer: minor,
      minor,
      percent,
      ...s,
      before: s.owed,
      credit: 0,
      partial: 0,
      back: 0,
      cap: undefined,
      raw: s.owed,
      /** Form 131A, line 11: under $50 left, a $50 order is recommended. */
      support: low ? 50 : s.payable,
    });
  }

  const lines = {
    a: income(i.a, "shared", children - 1),
    b: income(i.b, "shared", children - 1),
  };
  const combined = lines.a.available + lines.b.available;
  const share = both((w) => (combined > 0 ? lines[w].available / combined : 0));
  const table = vtExpenditure(combined, children);
  /** Line 8. */
  const twoHomes = table * 1.5;
  const total = twoHomes + allCosts;
  /** Lines 11 to 15, for the parent with less time. */
  const before = share[minor] * total;
  const credit = (percent / 100) * twoHomes;
  const partial = credit * vtPartial(percent);
  const raw = before - costs[minor] - credit + partial;
  /** § 657(c) and the note to line 18: never more than without the shared custody steps. */
  const cap = pos(share[minor] * (table + allCosts) - costs[minor]);
  const left = lines[minor].unadjusted - base.reserve;
  const down = raw < 0;
  const payer = down ? other(minor) : minor;
  /** § 656 protects whichever parent pays. */
  const leftPayer = lines[payer].unadjusted - base.reserve;
  const support = down
    ? Math.max(50, Math.min(-raw, leftPayer))
    : left < 50
      ? Math.min(50, raw, cap)
      : Math.min(raw, cap, left);
  return finish({
    ...base,
    kind: "shared" as const,
    payer,
    percent,
    lines,
    combined,
    share,
    table,
    total,
    owed: before,
    left: leftPayer,
    before,
    minor,
    credit,
    partial,
    back: 0,
    cap: !down && cap < raw ? cap : undefined,
    raw,
    support,
  });
}
