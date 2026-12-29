import { MA_CARE_LIMIT, MA_LOW, MA_TABLE_A, MA_TABLE_B, MA_TABLE_C, MA_TOP } from "./scale";

/**
 * Massachusetts Child Support Guidelines, effective December 1, 2025, following worksheet CJD 304
 * line by line. Weekly amounts. Line numbers below are the worksheet's.
 */
export const MA_EFFECTIVE_DATE = "2025-12-01";

export interface MaParent {
  gross?: number;
  /** 2d. Support paid for people outside this case. */
  otherSupport?: number;
  /** 2e. */
  health?: number;
  /** 2f. */
  dental?: number;
  /** 2g. For each child in turn. */
  childCare?: number[];
  /** 2b. Social Security for the children, sent to this parent. */
  benefit?: number;
}
export interface MaInputs {
  a: MaParent;
  b: MaParent;
  /** Line 1b: 1 shared, 2 mostly with one parent, 3 split. */
  box: 1 | 2 | 3;
  /** Box 2 only. */
  home?: "a" | "b";
  /** Children, or in box 3 those living with Parent A. */
  under18: number;
  over18: number;
  /** Box 3 only: those living with Parent B. */
  under18B?: number;
  over18B?: number;
  /** Whose retirement or disability the children's benefit comes from. */
  benefitFrom?: "a" | "b";
}
type Who = "a" | "b";
type Pair = Record<Who, number>;
const pos = (n: number | undefined) => Math.max(0, n ?? 0);
const cents = (n: number) => Number(n.toFixed(2));
const both = (f: (w: Who, o: Who) => number): Pair => ({ a: f("a", "b"), b: f("b", "a") });

/** Table A, for one child. */
export function maTableA(income: number): number {
  let row: (typeof MA_TABLE_A)[number] = MA_TABLE_A[0];
  for (const r of MA_TABLE_A) if (income >= r.from) row = r;
  return row.base + Math.round(row.rate * (income - row.above));
}
/** The shaded area of the chart: $15 to $33. */
const floor = (income: number) => (income <= MA_LOW ? maTableA(income) : 15);

/** `first` is the worksheet's Parent A: in box 2, the parent the children live with. */
function worksheet(i: MaInputs, first: Who, benefitIncome: Pair) {
  const second: Who = first === "a" ? "b" : "a";
  const box2 = i.box === 2;
  const counts = {
    [first]: { under: i.under18, over: i.over18 },
    [second]: box2
      ? { under: 0, over: 0 }
      : i.box === 3
        ? { under: pos(i.under18B), over: pos(i.over18B) }
        : { under: i.under18, over: i.over18 },
  } as Record<Who, { under: number; over: number }>;

  /** 3a to 3g. */
  const available = both((w) =>
    Math.max(
      0,
      Math.round(
        pos(i[w].gross) +
          benefitIncome[w] -
          (pos(i[w].otherSupport) + pos(i[w].health) + pos(i[w].dental)),
      ),
    ),
  );
  const combined = available.a + available.b;
  const share = both((w) => (available[w] === 0 ? 0 : cents(available[w] / combined)));
  const oneChild = maTableA(Math.min(combined, MA_TOP));
  const total = both((w) =>
    Math.round(oneChild * MA_TABLE_B[Math.min(5, counts[w].under + counts[w].over)]),
  );
  /** 4a to 4c. */
  const older = both((w) =>
    Math.round(total[w] * (MA_TABLE_C[counts[w].under]?.[counts[w].over] ?? 0)),
  );
  const adjusted = both((w) => total[w] - older[w]);
  /** 5a to 5c. */
  const otherShare = both((w, o) =>
    box2 && w === second
      ? 0
      : available[o] > MA_LOW
        ? adjusted[w] - Math.round(share[w] * adjusted[w])
        : floor(available[o]),
  );
  /** 6a, 6b. */
  const care = both((w, o) =>
    [0, 1, 2, 3, 4].reduce((sum, k) => {
      const own = pos(i[w].childCare?.[k]);
      const all = own + pos(i[o].childCare?.[k]);
      return sum + (all <= MA_CARE_LIMIT ? own : Math.round(own * (MA_CARE_LIMIT / all)));
    }, 0),
  );
  const careShare = both((w, o) => Math.round(share[o] * care[w]));
  const owed = both((w) => otherShare[w] + careShare[w]);
  /** 6d, 6e: when support is small beside the receiving parent's income. */
  const settled = both((w, o) => {
    if (box2) return owed[w];
    const part = available[w] === 0 ? 1 : cents(owed[w] / available[w]);
    if (part >= 0.1) return owed[w];
    return Math.max(Math.min(owed[w], (part + 0.1) * available[o]), floor(available[w]));
  });
  const recipient: Who = box2 || settled[first] >= settled[second] ? first : second;
  const payor: Who = recipient === "a" ? "b" : "a";
  return {
    counts,
    available,
    combined,
    share,
    oneChild,
    total,
    older,
    adjusted,
    otherShare,
    care,
    careShare,
    owed,
    settled,
    recipient,
    payor,
  };
}

export function calculateMa(i: MaInputs) {
  const first: Who = i.box === 2 ? (i.home ?? "a") : "a";
  const sent = both((w) => (i.benefitFrom ? pos(i[w].benefit) : 0));
  /** 2c: the whole benefit is income of the parent whose record it is paid on. */
  const all = both((w) => (i.benefitFrom === w ? sent.a + sent.b : 0));
  let sheet = worksheet(i, first, all);
  /** Line 6g: when that parent is the recipient, only what they receive themselves counts. */
  const rerun = i.box !== 2 && all[sheet.recipient] > 0;
  if (rerun) {
    const r = sheet.recipient;
    sheet = worksheet(i, first, { ...all, [r]: sent[r] });
  }
  const { recipient, payor, available, settled } = sheet;
  /** 6g. */
  const net = Math.max(0, settled[recipient] - settled[payor]);
  /** 7a, 7b. */
  const part = available[recipient] === 0 ? 1 : cents(net / available[recipient]);
  const disparity = i.box === 2 && part < 0.1;
  const before = disparity
    ? Math.max(
        Math.min(settled[recipient], net, (part + 0.1) * available[payor]),
        floor(available[recipient]),
      )
    : net;
  /** 7c, 7d. */
  const benefit = i.benefitFrom === payor ? sent[recipient] : 0;
  const support = Math.max(0, Math.round(before - benefit));
  const ofIncome = available[payor] === 0 ? 1 : cents(support / available[payor]);
  /** 8a, 8b. */
  const above = Math.max(0, sheet.combined - MA_TOP);
  return {
    ...sheet,
    payer: payor,
    payee: recipient,
    first,
    rerun,
    net,
    disparity,
    before,
    benefit,
    support,
    ofIncome,
    hardship: support > 0 && ofIncome >= 0.4,
    above,
    aboveShare: both((w) => Math.round(above * sheet.share[w])),
  };
}
