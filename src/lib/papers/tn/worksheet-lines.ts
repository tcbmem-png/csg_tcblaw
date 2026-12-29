import { calculate } from "@/lib/calc/calc";
import { lookupBcso } from "@/lib/calc/bcso";
import type { CalcInputs, CalcOutputs } from "@/lib/calc/types";

/**
 * The Tennessee Child Support Worksheet, line by line, as it is laid out in
 * Tenn. Comp. R. & Regs. 1240-02-04-.08(2) and (4) (October 2021 revision).
 *
 * Column 0 is "Mother or Parent 1", column 1 is "Father or Parent 2". Every
 * value is a plain number; `null` means the instructions leave the cell blank.
 */
export type Pair = [number | null, number | null];

export interface WorksheetLines {
  /** Which calculator parent sits in column 0. */
  columnOfA: 0 | 1;
  /** Column of the alternate residential parent (Line 5). */
  arp: 0 | 1;
  l1: Pair;
  l1a: Pair;
  l1b: Pair;
  l1c: Pair;
  l1d: Pair;
  l1e: Pair;
  l2: Pair;
  l2a: number;
  l3: Pair;
  l3a: [boolean, boolean];
  l4: Pair;
  l4a: Pair;
  l4b: Pair;
  l5: Pair;
  l5a: Pair;
  l5b: Pair;
  l6a: Pair;
  l6b: Pair;
  l7: Pair;
  l8a: Pair;
  l8b: Pair;
  l8c: Pair;
  l9: Pair;
  l10: Pair;
  l11: Pair;
  /** Presumptive order, held to the statutory threshold (Line 12). */
  l12: Pair;
  /** The same figure before the threshold. */
  pcsoUncapped: number;
  pcso: number;
  capped: boolean;
  /** Column of the parent who pays, or null when nobody does. */
  payer: 0 | 1 | null;
  /** Signed: positive when the payer owes more than the presumptive order. */
  l14: Pair;
  l15: boolean;
  l16: Pair;
  /** Final order before the child's federal benefit is taken off. */
  final: number;
  l17: Pair;
}

const other = (c: 0 | 1): 0 | 1 => (c === 0 ? 1 : 0);
const at = (c: 0 | 1, v: number | null): Pair => (c === 0 ? [v, null] : [null, v]);
const r = (n: number) => Math.round(n);

export function parentingDays(i: CalcInputs): { a: number; b: number } {
  if (i.parentingType === "equal") return { a: 182.5, b: 182.5 };
  if (i.parentingType === "custom") {
    const a = i.parentADays ?? 285;
    return { a, b: i.parentBDays ?? 365 - a };
  }
  return i.arpForStandard === "parent_a" ? { a: 80, b: 285 } : { a: 285, b: 80 };
}

export function worksheetLines(
  i: CalcInputs,
  columnOfA: 0 | 1 = 0,
  o: CalcOutputs = calculate(i),
): WorksheetLines {
  const put = <T>(a: T, b: T): [T, T] => (columnOfA === 0 ? [a, b] : [b, a]);
  const colB = other(columnOfA);
  const sum = (p: Pair) => (p[0] ?? 0) + (p[1] ?? 0);

  const l1 = put(i.parentAGrossMonthly, i.parentBGrossMonthly);
  const l1a = put(i.parentAFederalBenefit || 0, i.parentBFederalBenefit || 0);
  const l1b = put(i.parentASECredit, i.parentBSECredit);
  const l1c = [0, 1].map((c) => l1[c] + l1a[c] - l1b[c]) as [number, number];
  const l1d = put(i.parentAInhomeCredit, i.parentBInhomeCredit);
  const l1e = put(i.parentAPriorSupport, i.parentBPriorSupport);
  const l2 = [0, 1].map((c) => Math.max(0, l1c[c] - l1d[c] - l1e[c])) as [number, number];
  const l2a = l2[0] + l2[1];
  const pi: [number, number] = l2a > 0 ? [l2[0] / l2a, l2[1] / l2a] : [0, 0];

  const days = parentingDays(i);
  const d = put(days.a, days.b);
  // Equal time: Mother or Parent 1 stands in as the primary parent (Line 4(iii)).
  const arp: 0 | 1 = Math.abs(d[0] - d[1]) < 0.5 ? 1 : d[0] < d[1] ? 0 : 1;
  const prp = other(arp);
  const bcso = l2a > 0 ? lookupBcso(l2a, i.numChildren).bcso : 0;

  const reserve = (c: 0 | 1): number | null => {
    if (l2[c] <= 0) return null;
    const own = lookupBcso(l2[c], i.numChildren);
    return own.isShaded ? own.bcso : null;
  };

  const share = bcso * pi[arp];
  const b4 = reserve(arp);
  let l5a: Pair = [null, null];
  let l5b: Pair = [null, null];
  let l6a: Pair = [null, null];
  let l6b: Pair = [null, null];
  let l4b: Pair = at(arp, b4);
  const l7: [number, number] = [0, 0];
  const low = Math.min(share, b4 ?? Infinity);

  if (d[arp] <= 68) {
    const more = ((69 - d[arp]) / 365) * low;
    l5a = at(arp, more);
    l5b = at(arp, low + more);
    l7[arp] = low + more;
  } else if (d[arp] >= 92) {
    const less = ((2 / 182.5) * d[arp] - 1) * bcso * pi[prp];
    l6a = at(arp, less);
    const left = share - less;
    if (left >= 0) {
      l6b = at(arp, left);
      l7[arp] = Math.min(left, b4 ?? Infinity);
    } else {
      // The primary parent owes. Rule .04(7)(h)4(v) checks that parent's own
      // income against the shaded area instead.
      const p4 = reserve(prp);
      l4b = at(prp, p4);
      l6b = at(prp, -left);
      l7[prp] = Math.min(-left, p4 ?? Infinity);
    }
  } else {
    l7[arp] = low;
  }

  const paid = (
    amount: number,
    by: "parent_a" | "parent_b" | "split_pro_rata",
  ): [number, number] =>
    by === "split_pro_rata"
      ? [amount * pi[0], amount * pi[1]]
      : by === "parent_a"
        ? put(amount, 0)
        : put(0, amount);
  const l8a = paid(i.healthPremiumMonthly, i.healthPaidBy);
  const l8b = paid(i.uninsuredMedicalMonthly, i.uninsuredMedicalPaidBy);
  const l8c = paid(i.childcareMonthly, i.childcarePaidBy);
  const l9 = [0, 1].map((c) => l8a[c] + l8b[c] + l8c[c]) as [number, number];
  const l10: [number, number] = [pi[0] * l9[1], pi[1] * l9[0]];
  const l11: [number, number] = [l7[0] + l10[0], l7[1] + l10[1]];

  const l3a = put(!!i.parentAMeansTestedOnly, !!i.parentBMeansTestedOnly);
  const gap = l11[0] - l11[1];
  let payer: 0 | 1 | null = r(Math.abs(gap)) === 0 ? null : gap > 0 ? 0 : 1;
  const zeroed = payer !== null && l3a[payer];
  const pcsoUncapped = zeroed ? 0 : r(Math.abs(gap));
  const max = o.pcsoStatutoryMax || Infinity;
  const pcso = Math.min(pcsoUncapped, max);

  // The final order comes from the calculator, so the papers and the page
  // always show one number.
  const benefitFromA = o.federalBenefitOffsetFromA;
  const finalFromA = o.allInMonthlyFromA - benefitFromA;
  const finalPayer: 0 | 1 | null = r(finalFromA) === 0 ? null : finalFromA > 0 ? columnOfA : colB;
  if (payer === null) payer = finalPayer;
  const signed =
    payer === null ? 0 : finalPayer === payer ? Math.abs(finalFromA) : -Math.abs(finalFromA);
  const min = o.minimumOrderApplied;
  // Above the threshold the presumptive order stays at the threshold. Anything
  // more is for the court to add, so it is not carried into the final order.
  const finalAmt = zeroed ? 0 : r(signed) - (pcsoUncapped - pcso);
  const dev = min || zeroed ? 0 : finalAmt - pcso;
  const benefit = Math.abs(benefitFromA);

  return {
    columnOfA,
    arp,
    l1,
    l1a,
    l1b,
    l1c,
    l1d,
    l1e,
    l2,
    l2a,
    l3: [pi[0] * 100, pi[1] * 100],
    l3a,
    l4: at(prp, bcso),
    l4a: arp === 0 ? [share, 0] : [0, share],
    l4b,
    l5: at(arp, d[arp]),
    l5a,
    l5b,
    l6a,
    l6b,
    l7,
    l8a,
    l8b,
    l8c,
    l9,
    l10,
    l11,
    l12: payer === null ? [0, 0] : at(payer, pcso),
    pcsoUncapped,
    pcso,
    capped: pcso < pcsoUncapped,
    payer,
    l14: payer !== null && dev !== 0 ? at(payer, dev) : [null, null],
    l15: min,
    l16: payer === null ? [0, 0] : at(payer, finalAmt),
    final: finalAmt,
    l17:
      payer !== null && benefit > 0 && sum(l1a) > 0
        ? at(payer, Math.max(0, finalAmt - benefit))
        : [null, null],
  };
}
