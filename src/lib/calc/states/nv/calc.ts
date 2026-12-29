/**
 * Nevada child support, NAC 425.100 to 425.170: a tiered percentage of each
 * obligor's gross monthly income. With joint physical custody each parent is an
 * obligor and the two amounts are offset (NAC 425.115).
 *
 * YEARLY: NV_LOW_INCOME changes by March 31 (NAC 425.145(3)).
 */
export const NV_EFFECTIVE_DATE = "2025-07-07";
export const NV_MAX_CHILDREN = 10;

/** Percent of income by tier, NAC 425.140(1)-(4). */
const RATES: Record<number, readonly [number, number, number]> = {
  1: [16, 8, 4],
  2: [22, 11, 6],
  3: [26, 13, 6],
  4: [28, 14, 7],
};
export const NV_TIERS = [6000, 10000] as const;

/** Each child past four adds 2, 1 and 0.5 points, NAC 425.140(5). */
export function nvRates(numChildren: number): [number, number, number] {
  const [a, b, c] = RATES[Math.min(4, numChildren)];
  const extra = Math.max(0, numChildren - 4);
  return [a + 2 * extra, b + extra, c + 0.5 * extra];
}

/**
 * The Administrative Office of the Courts' 2026 low-income schedule,
 * nvcourts.gov, read December 29, 2026: 29 rows from 75 to 150 percent of the
 * monthly poverty level for one person, stepping from 66 percent of the regular
 * rate up to all of it. This formula reproduces the printed amounts.
 */
export const NV_LOW_INCOME = { year: 2026, povertyMonthly: 1330, rows: 29, firstShare: 0.66 };

const cents = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
const dollars = (n: number) => Math.floor(n + 0.5 + 1e-9);

export interface NvLowIncomeRow {
  upTo: number;
  amount: number;
}

export function nvLowIncomeRow(index: number, numChildren: number): NvLowIncomeRow {
  const { povertyMonthly, rows, firstShare } = NV_LOW_INCOME;
  const step = index / (rows - 1);
  const income = povertyMonthly * (0.75 + 0.75 * step);
  const rate = (nvRates(numChildren)[0] / 100) * (firstShare + (1 - firstShare) * step);
  return { upTo: dollars(income), amount: dollars(income * rate) };
}

/** The row printed for this income, or null when the schedule does not reach it. */
export function nvLowIncome(income: number, numChildren: number): NvLowIncomeRow | null {
  if (income < NV_LOW_INCOME.povertyMonthly * 0.75) return null;
  for (let i = 0; i < NV_LOW_INCOME.rows; i++) {
    const row = nvLowIncomeRow(i, numChildren);
    if (income <= row.upTo) return row;
  }
  return null;
}

export function nvBase(income: number, numChildren: number): number {
  if (numChildren <= 0) return 0;
  const [a, b, c] = nvRates(numChildren);
  const [t1, t2] = NV_TIERS;
  return cents(
    (Math.min(income, t1) * a +
      Math.max(0, Math.min(income, t2) - t1) * b +
      Math.max(0, income - t2) * c) /
      100,
  );
}

export interface NvInputs {
  incomeA: number;
  incomeB: number;
  /** Children by where they live: primarily with A, with B, or jointly. */
  withA: number;
  withB: number;
  joint: number;
  /** Use the low-income schedule where a parent's income is on it. */
  useLowIncome?: boolean;
  /** Child care and medical support a court adds to each parent's obligation. */
  addedToA?: number;
  addedToB?: number;
}

export interface NvParent {
  children: number;
  base: number;
  lowIncome: NvLowIncomeRow | null;
  added: number;
  total: number;
}

export interface NvOutputs {
  a: NvParent;
  b: NvParent;
  /** Positive: Parent A pays Parent B. */
  netFromA: number;
}

function parent(income: number, children: number, low: boolean, added: number): NvParent {
  if (children <= 0) return { children: 0, base: 0, lowIncome: null, added: 0, total: 0 };
  const inc = Math.max(0, income);
  const row = low ? nvLowIncome(inc, children) : null;
  const base = row ? row.amount : nvBase(inc, children);
  const extra = Math.max(0, added);
  return { children, base, lowIncome: row, added: extra, total: cents(base + extra) };
}

/** NAC 425.115(2)-(4), 425.117. */
export function calculateNv(i: NvInputs): NvOutputs {
  const low = i.useLowIncome ?? false;
  const a = parent(i.incomeA, i.withB + i.joint, low, i.addedToA ?? 0);
  const b = parent(i.incomeB, i.withA + i.joint, low, i.addedToB ?? 0);
  return { a, b, netFromA: cents(a.total - b.total) };
}
