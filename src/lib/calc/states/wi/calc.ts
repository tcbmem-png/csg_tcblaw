/**
 * Wisconsin child support, Wis. Admin. Code ch. DCF 150: a percentage of the
 * payer's gross monthly income, with formulas for shared and split placement and
 * optional schedules for low and high incomes. Monthly amounts.
 *
 * YEARLY: WI_LOW_INCOME (Appendix C) changes every March 1.
 */
export const WI_EFFECTIVE_DATE = "2026-03-01";
export const WI_HIGH_TIERS = [7000, 12500] as const;
export const WI_SHARED_MIN = 25;

// The small nudge keeps exact half cents, such as the rule's 130.545, rounding up.
const cents = (n: number) => Math.round(n * 100 + 1e-6) / 100;
const index = (numChildren: number) => Math.min(5, Math.max(1, numChildren)) - 1;

/** DCF 150.035(2) and 150.04(5)(c), (d), in percent, by income tier. */
export function wiRates(numChildren: number): [number, number, number] {
  const i = index(numChildren);
  return [[17, 25, 29, 31, 34][i], [14, 20, 23, 25, 27][i], [10, 15, 17, 19, 20][i]];
}

/**
 * Appendix C as printed for March 1, 2026 (Register February 2026 No. 842),
 * copied from the page. Its last two income steps are uneven and its rounding is
 * not uniform, so no formula gives every figure.
 */
export const WI_LOW_INCOME = {
  year: 2026,
  /** Where the schedule starts: 75 percent of $1,330, the monthly poverty level. */
  from: 997.5,
  upTo: [
    998, 1033, 1068, 1104, 1140, 1176, 1212, 1248, 1284, 1320, 1356, 1392, 1428, 1464, 1500, 1536,
    1572, 1608, 1644, 1680, 1716, 1752, 1788, 1824, 1860, 1896, 1932, 1995, 2031,
  ],
  /** One to five children. */
  amounts: [
    [112, 165, 191, 204, 224],
    [118, 174, 201, 215, 236],
    [124, 183, 212, 227, 248],
    [131, 192, 223, 238, 261],
    [137, 202, 234, 250, 275],
    [144, 212, 246, 263, 288],
    [151, 222, 258, 275, 302],
    [158, 232, 270, 288, 316],
    [165, 243, 282, 301, 331],
    [173, 254, 294, 315, 345],
    [180, 265, 307, 328, 360],
    [188, 276, 320, 342, 376],
    [196, 288, 334, 357, 391],
    [204, 299, 347, 371, 407],
    [212, 311, 361, 386, 423],
    [220, 323, 375, 401, 440],
    [228, 336, 389, 416, 457],
    [237, 348, 404, 432, 474],
    [246, 361, 419, 448, 491],
    [254, 374, 434, 464, 509],
    [263, 387, 449, 480, 527],
    [272, 401, 465, 497, 545],
    [282, 414, 481, 514, 564],
    [291, 428, 497, 531, 583],
    [301, 442, 513, 549, 602],
    [311, 457, 530, 566, 621],
    [320, 471, 547, 584, 641],
    [335, 493, 572, 611, 670],
    [345, 508, 589, 630, 691],
  ],
};

export interface WiLowIncomeRow {
  upTo: number;
  /** Whole dollars. */
  amount: number;
}

export function wiLowIncomeRow(row: number, numChildren: number): WiLowIncomeRow {
  const { upTo, amounts } = WI_LOW_INCOME;
  return { upTo: upTo[row], amount: amounts[row][index(numChildren)] };
}

/** The row for this income, or null when the schedule does not reach it. */
export function wiLowIncome(income: number, numChildren: number): WiLowIncomeRow | null {
  if (income < WI_LOW_INCOME.from) return null;
  const row = WI_LOW_INCOME.upTo.findIndex((max) => income <= max);
  return row < 0 ? null : wiLowIncomeRow(row, numChildren);
}

/** One parent's percentage-standard amount. */
export function wiStandard(income: number, numChildren: number, reducedHigh = false): number {
  const [r1, r2, r3] = wiRates(numChildren);
  if (!reducedHigh) return cents((income * r1) / 100);
  const [t1, t2] = WI_HIGH_TIERS;
  return cents(
    (Math.min(income, t1) * r1 +
      Math.max(0, Math.min(income, t2) - t1) * r2 +
      Math.max(0, income - t2) * r3) /
      100,
  );
}

/** Per-child percentage when children are placed differently, as the rule prints it. */
export function wiProRata(numChildren: number): number {
  return cents(wiRates(numChildren)[0] / Math.max(1, numChildren));
}

export interface WiInputs {
  incomeA: number;
  incomeB: number;
  /** Support for earlier children, subtracted from income (DCF 150.04(1)). */
  earlierA?: number;
  earlierB?: number;
  /** Children by placement. Shared: at least 25 percent of the year with each. */
  withA: number;
  withB: number;
  shared: number;
  /** Percent of the year the shared children are with Parent A, 25 to 75. */
  sharedPercentA?: number;
  /** Options a court may use, for a payer without shared or split placement. */
  useLowIncome?: boolean;
  useHighIncome?: boolean;
}

export type WiPlacement = "primary" | "shared" | "split" | "combined";

export interface WiOutputs {
  placement: WiPlacement;
  incomeA: number;
  incomeB: number;
  /** Children placed primarily with the other parent. */
  primaryA: number;
  primaryB: number;
  lowIncome: WiLowIncomeRow | null;
  /** Shared children, after the 150 percent step and the time share. */
  sharedA: number;
  sharedB: number;
  /** The percentage-standard amount the payer cannot exceed, when it applied. */
  limitedTo: number | null;
  /** Positive: Parent A pays Parent B. */
  netFromA: number;
}

export function calculateWi(i: WiInputs): WiOutputs {
  const income = (gross: number, earlier = 0) =>
    Math.max(0, cents(Math.max(0, gross) - Math.max(0, earlier)));
  const incomeA = income(i.incomeA, i.earlierA);
  const incomeB = income(i.incomeB, i.earlierB);
  const total = i.withA + i.withB + i.shared;
  const placement: WiPlacement =
    i.shared > 0
      ? i.withA + i.withB > 0
        ? "combined"
        : "shared"
      : i.withA > 0 && i.withB > 0
        ? "split"
        : "primary";
  const out: WiOutputs = {
    placement,
    incomeA,
    incomeB,
    primaryA: 0,
    primaryB: 0,
    lowIncome: null,
    sharedA: 0,
    sharedB: 0,
    limitedTo: null,
    netFromA: 0,
  };
  if (total === 0) return out;

  if (placement === "primary") {
    const payerIsA = i.withB > 0;
    const inc = payerIsA ? incomeA : incomeB;
    out.lowIncome = i.useLowIncome ? wiLowIncome(inc, total) : null;
    const amount = out.lowIncome?.amount ?? wiStandard(inc, total, i.useHighIncome);
    if (payerIsA) out.primaryA = amount;
    else out.primaryB = amount;
    out.netFromA = payerIsA ? amount : -amount;
    return out;
  }

  // Shared placement alone uses the percentage for that many children
  // (150.035(1)(b)); any split uses an equal part of it per child (150.04(3), (6)(b)).
  const rate = (n: number) =>
    n === 0 ? 0 : placement === "shared" ? wiRates(n)[0] : cents(wiProRata(total) * n);
  const timeA = Math.min(100 - WI_SHARED_MIN, Math.max(WI_SHARED_MIN, i.sharedPercentA ?? 50));
  out.primaryA = cents((incomeA * rate(i.withB)) / 100);
  out.primaryB = cents((incomeB * rate(i.withA)) / 100);
  if (i.shared > 0) {
    out.sharedA = cents((incomeA * rate(i.shared) * 1.5 * (100 - timeA)) / 10000);
    out.sharedB = cents((incomeB * rate(i.shared) * 1.5 * timeA) / 10000);
  }
  const net = cents(out.primaryA + out.sharedA - out.primaryB - out.sharedB);
  out.netFromA = net;
  if (i.shared > 0) {
    const limit = wiStandard(net > 0 ? incomeA : incomeB, total);
    if (Math.abs(net) > limit) {
      out.limitedTo = limit;
      out.netFromA = net > 0 ? limit : -limit;
    }
  }
  return out;
}
