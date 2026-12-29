import { TX_TAX } from "../tx/calc";

/**
 * Montana Child Support Guidelines, ARM 37.62.101 to 37.62.148, on the state's Worksheets A to E
 * (August 2025) with the tables in policy CS 404.2. Yearly amounts, whole dollars.
 */
export const MT_EFFECTIVE_DATE = "2026-02-01";
/** Policy CS 404.2, effective February 1, 2026. New every February. */
export const MT_TABLES = {
  personal: 20748,
  /** Table 2, one to eight children. */
  primary: [6224, 10374, 14523, 16598, 18673, 20748, 22822, 24897],
  otherChildren: [3112, 5187, 7262, 8299, 9336, 10374, 11411, 12449],
  mile: 0.725,
  standardTravel: 1450,
} as const;
/** HB 337 (2025), tax year 2027, single filer, on federal taxable income. */
export const MT_TAX = { year: 2027, low: 0.047, high: 0.054, from: 65000 } as const;
/** ARM 37.62.128(3); five children from Worksheet E. */
export const MT_SOLA = [0.14, 0.21, 0.27, 0.31, 0.35, 0.39, 0.43, 0.47] as const;
/** ARM 37.62.126(3): income ratio up to this, multiplier. */
export const MT_MINIMUM: readonly (readonly [number, number])[] = [
  [0.25, 0],
  [0.31, 0.01],
  [0.38, 0.02],
  [0.45, 0.03],
  [0.52, 0.04],
  [0.59, 0.05],
  [0.66, 0.06],
  [0.73, 0.07],
  [0.8, 0.08],
  [0.87, 0.09],
  [0.94, 0.1],
  [1, 0.11],
];
export const MT_DAYS = 110;
export const MT_CREDIT = 0.0069;

type Who = "a" | "b";
type Pair = Record<Who, number>;
export interface MtParent {
  wages?: number;
  /** Net self-employment income. */
  selfEmployment?: number;
  /** Income with no tax on it, and the federal earned income credit. */
  untaxed?: number;
  /** Actual income, Social Security and Medicare taxes, when known. */
  taxes?: number;
  otherChildren?: number;
  otherSupport?: number;
  alimonyPaid?: number;
  /** Mandatory retirement, required work costs and other allowed deductions. */
  deductions?: number;
  childCare?: number;
  health?: number;
  medical?: number;
  miles?: number;
  travel?: number;
}
export interface MtInputs {
  a: MtParent;
  b: MtParent;
  /** Days a year each child spends with Parent B, one entry for each child, up to eight. */
  daysB: readonly number[];
}

const pos = (n: number | undefined) => Math.max(0, n ?? 0);
const whole = (n: number) => Math.round(n + 1e-9);
const both = (f: (w: Who) => number): Pair => ({ a: f("a"), b: f("b") });
const other = (w: Who): Who => (w === "a" ? "b" : "a");

/** Taxes for a single person, ARM 37.62.110(1)(d), (e). */
export function mtTaxes(p: MtParent) {
  const wages = pos(p.wages);
  const self = pos(p.selfEmployment);
  const base = TX_TAX.socialSecurityWageBase;
  const earned = self * 0.9235;
  const selfTax = Math.min(earned, Math.max(0, base - wages)) * 0.124 + earned * 0.029;
  const payroll = Math.min(wages, base) * 0.062 + wages * 0.0145 + selfTax;
  const taxable = Math.max(0, wages + self - selfTax / 2 - TX_TAX.standardDeduction);
  let federal = 0;
  TX_TAX.brackets.forEach(([from, rate], i) => {
    const to = TX_TAX.brackets[i + 1]?.[0] ?? Infinity;
    if (taxable > from) federal += (Math.min(taxable, to) - from) * rate;
  });
  const state =
    Math.min(taxable, MT_TAX.from) * MT_TAX.low + Math.max(0, taxable - MT_TAX.from) * MT_TAX.high;
  return { federal: whole(federal), state: whole(state), payroll: whole(payroll) };
}

/** Worksheet C: the minimum when income after deductions is no more than the personal allowance. */
export function mtMinimum(after: number, personal = MT_TABLES.personal): number {
  const ratio = after / personal;
  const step = MT_MINIMUM.find(([to]) => ratio <= to) ?? MT_MINIMUM[MT_MINIMUM.length - 1];
  return whole(after * step[1]);
}

export function calculateMt(i: MtInputs) {
  const days = i.daysB.slice(0, 8).map((d) => Math.min(365, pos(d)));
  const n = Math.max(1, days.length);

  /** Lines 1 to 3. */
  const income = both((w) => whole(pos(i[w].wages) + pos(i[w].selfEmployment) + pos(i[w].untaxed)));
  const taxes = both((w) => {
    const known = i[w].taxes;
    if (known !== undefined && known > 0) return whole(known);
    const t = mtTaxes(i[w]);
    return t.federal + t.state + t.payroll;
  });
  const forOthers = both((w) => {
    const k = Math.min(8, Math.floor(pos(i[w].otherChildren)));
    return k > 0 ? MT_TABLES.otherChildren[k - 1] : 0;
  });
  const after = both((w) =>
    Math.max(
      0,
      income[w] -
        taxes[w] -
        forOthers[w] -
        whole(pos(i[w].otherSupport)) -
        whole(pos(i[w].alimonyPaid)) -
        whole(pos(i[w].deductions)),
    ),
  );
  /** Lines 5 to 9. */
  const available = both((w) => Math.max(0, after[w] - MT_TABLES.personal));
  const minimum = both((w) => (available[w] > 0 ? whole(after[w] * 0.12) : mtMinimum(after[w])));
  const counted = both((w) => Math.max(available[w], minimum[w]));
  const combined = counted.a + counted.b;
  const share = both((w) => (combined > 0 ? counted[w] / combined : 0));

  /** Lines 11 to 13. */
  const primary = MT_TABLES.primary[n - 1];
  const paid = both((w) => whole(pos(i[w].childCare) + pos(i[w].health) + pos(i[w].medical)));
  const supplement = paid.a + paid.b;
  const needs = primary + supplement;

  /** Lines 14 to 22. */
  const atMinimum = { a: minimum.a > available.a, b: minimum.b > available.b };
  const part = both((w) => Math.min(whole(needs * share[w]), available[w]));
  const travel = both((w) =>
    Math.max(
      0,
      whole(pos(i[w].miles) * MT_TABLES.mile + pos(i[w].travel)) - MT_TABLES.standardTravel,
    ),
  );
  const forSola = both((w) => Math.max(0, available[w] - part[w] - travel[w]));
  const sola = both((w) => (atMinimum[w] ? 0 : whole(forSola[w] * MT_SOLA[n - 1])));
  const gross = both((w) => (atMinimum[w] ? minimum[w] : Math.max(part[w] + sola[w], minimum[w])));
  const net = both((w) => Math.max(0, gross[w] - paid[w]));

  /** Line 26: Worksheet B when a child is over 110 days with both, or the homes are split. */
  const shared = days.some((d) => d > MT_DAYS && 365 - d > MT_DAYS);
  const mostlyB = days.filter((d) => d > 182.5).length;
  const split = !shared && mostlyB > 0 && mostlyB < days.length;
  const detail = shared || split;

  const kids = days.map((d) => {
    if (!detail) {
      const from: Who = d > 182.5 ? "a" : "b";
      return { days: d, from, yearly: net[from] / n };
    }
    /** Costs are divided evenly, so each child has the same share of the needs. */
    const own = both(
      (w) => whole((gross[w] - sola[w]) / n) + whole(sola[w] / n) - whole(paid[w] / n),
    );
    const time: Pair = { a: 365 - d, b: d };
    if (!(time.a > MT_DAYS && time.b > MT_DAYS)) {
      const from: Who = time.a < time.b ? "a" : "b";
      return { days: d, from, yearly: own[from] };
    }
    const left = both((w) => own[w] - whole((time[w] - MT_DAYS) * MT_CREDIT * own[w]));
    const from: Who = left.b > left.a || (left.b === left.a && time.b <= time.a) ? "b" : "a";
    return { days: d, from, yearly: Math.min(left[from] - left[other(from)], own[from]) };
  });
  /** ARM 37.62.134(2): each child's month is rounded, then added up. */
  const monthly = kids.map((k) => ({ ...k, monthly: whole(k.yearly / 12) }));
  const total = both((w) => monthly.reduce((s, k) => s + (k.from === w ? k.monthly : 0), 0));
  const payer: Who =
    total.b > total.a || (total.b === total.a && monthly[0]?.from !== "a") ? "b" : "a";

  return {
    children: n,
    payer,
    payee: other(payer),
    income,
    taxes,
    after,
    available,
    minimum,
    atMinimum,
    counted,
    combined,
    share,
    primary,
    supplement,
    needs,
    part,
    travel,
    sola,
    gross,
    paid,
    net,
    kind: shared ? ("shared" as const) : split ? ("split" as const) : ("sole" as const),
    /** Line 22 is the 12% minimum, not the share plus the standard of living amount. */
    floor: both((w) => (atMinimum[w] || gross[w] === minimum[w] ? 1 : 0)),
    kids: monthly,
    total,
    support: Math.abs(total.a - total.b),
  };
}
