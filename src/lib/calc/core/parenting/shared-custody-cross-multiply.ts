/**
 * The 1.5× shared-custody family — one parameterized strategy reused by LA, AL,
 * and FL (contract v1.4). Multiply the basic obligation by `multiplier`,
 * allocate each parent's share by `creditMethod`, then offset.
 *
 *   LA (La. R.S. 9:315.9): multiplier 1.5, trigger qualitative_shared_custody,
 *     creditMethod cross_multiply_time_share, boundary ceiling
 *     (capped at the obligor's domiciliary-worksheet amount — 9:315.9(A)(7)).
 *   FL: multiplier 1.5, trigger overnight_threshold (73), cross_multiply, none.
 *   AL (Rule 32(C)(7)): multiplier 1.5, trigger qualitative, half_credit.
 *
 * Implemented now: cross_multiply_time_share (LA/FL), both triggers, boundary
 * ceiling/none. half_credit (AL) and boundary "floor" are fenced fail-loud
 * until the AL pack lands with fixtures to pin them — per the core convention.
 * Time shares come from parentADays/parentBDays (overnight proportions).
 */
import type {
  ParentingInput,
  ParentingResult,
  ParentingStrategy,
} from "./types";

export interface SharedCustodyCrossMultiplyParams {
  /** Gross-up applied to the basic obligation before allocation. 1.5 for LA/AL/FL. */
  multiplier: number;
  trigger: {
    type: "qualitative_shared_custody" | "overnight_threshold";
    /** Overnights at/above which shared custody applies (FL: 73). */
    thresholdOvernights: number | null;
  };
  creditMethod: "cross_multiply_time_share" | "half_credit";
  boundary: "ceiling" | "floor" | "none";
  /** Whole-dollar rounding of the grossed-up obligation (SC's calculator). */
  roundAdjusted?: (n: number) => number;
  /**
   * Step from the sole-custody amount down to the shared one over a band of
   * overnights (SC Regs. 114-4730): sole - (sole - shared) x (nights - from + 1)
   * / divisor, through the last night of the band.
   */
  graduated?: { from: number; through: number; divisor: number };
  /**
   * Note shown when overnights are entered but the shared formula does not run,
   * so the user knows the number is the sole-custody one. Keeps state prose out
   * of core.
   */
  notSharedNote?: (payorOvernights: number) => string | null;
}

/** Overnights count as equal at 182/183 (365 nights cannot split evenly). */
const isEvenSplit = (a: number, b: number): boolean =>
  a > 0 && b > 0 && Math.abs(a - b) <= 1;

function sharedApplies(
  input: ParentingInput,
  p: SharedCustodyCrossMultiplyParams,
): boolean {
  // Equal time is shared custody in every state here. The screen sends no
  // overnights for it; the split defaults to 50/50 below.
  if (input.parentingType === "equal") return true;
  if (input.parentingType !== "custom") return false;
  const a = input.parentADays ?? 0;
  const b = input.parentBDays ?? 0;
  if (p.trigger.type === "qualitative_shared_custody") return isEvenSplit(a, b);
  // overnight_threshold: the lesser-time parent has >= threshold overnights.
  const threshold = p.trigger.thresholdOvernights ?? Infinity;
  return Math.min(a, b) >= threshold;
}

export const sharedCustodyCrossMultiply: ParentingStrategy<
  SharedCustodyCrossMultiplyParams
> = (input, p) => {
  const { bcso, piA, piB } = input;
  const warnings: string[] = [];

  // --- Not shared custody: plain income-shares. The payor is the parent with
  //     fewer overnights when they were entered, else the designated one. ---
  if (!sharedApplies(input, p)) {
    const a = input.parentADays ?? 0;
    const b = input.parentBDays ?? 0;
    const byNights = input.parentingType === "custom" && a !== b;
    const payor = byNights
      ? a < b
        ? "parent_a"
        : "parent_b"
      : (input.arpForStandard ?? "parent_a");
    if (byNights) {
      const note = p.notSharedNote?.(Math.min(a, b));
      if (note) warnings.push(note);
    }
    if (payor === "parent_a") {
      return {
        netFromA: bcso * piA,
        multiplier: null,
        arpIdentity: "parent_a",
        band: "standard",
        arpDays: 0,
        warnings,
      };
    }
    return {
      netFromA: -bcso * piB,
      multiplier: null,
      arpIdentity: "parent_b",
      band: "standard",
      arpDays: 0,
      warnings,
    };
  }

  // --- AL half_credit (Rule 32(C)(7), CS-42-S) ---
  // Gross the BCSO up by the multiplier; each parent's adjusted obligation is
  // their income share of the adjusted amount; each is credited HALF of the
  // adjusted obligation; the higher-adjusted parent pays the difference. The
  // half-credit is equal for both parents, so it cancels in the offset and the
  // net is simply the difference of the two income-share obligations.
  // SSR / $50 minimum / zero-dollar do NOT apply on CS-42-S → suppressLowIncome.
  if (p.creditMethod === "half_credit") {
    const adjusted = bcso * p.multiplier;
    const netFromA = piA * adjusted - piB * adjusted;
    return {
      netFromA,
      multiplier: p.multiplier,
      arpIdentity:
        netFromA > 0 ? "parent_a" : netFromA < 0 ? "parent_b" : "equal",
      band: "shared_custody",
      arpDays: Math.min(input.parentADays ?? 0, input.parentBDays ?? 0),
      warnings,
      suppressLowIncome: true,
    };
  }
  if (p.boundary === "floor") {
    throw new Error(
      "shared_custody_cross_multiply: boundary 'floor' is not implemented yet " +
        "(no current state uses it; LA=ceiling, AL/FL=none).",
    );
  }

  // --- Shared custody: 1.5× gross-up, cross-multiply by the OTHER parent's time ---
  const grossedUp = bcso * p.multiplier;
  const adjusted = p.roundAdjusted ? p.roundAdjusted(grossedUp) : grossedUp;
  const aDays = input.parentADays ?? 0;
  const bDays = input.parentBDays ?? 0;
  const totalDays = aDays + bDays;
  // Approximately-equal default when time data is absent (qualitative trigger).
  const timeA = totalDays > 0 ? aDays / totalDays : 0.5;
  const timeB = totalDays > 0 ? bDays / totalDays : 0.5;

  // Each parent's theoretical obligation cross-multiplied by the OTHER parent's
  // physical-custody time share, then offset (La. R.S. 9:315.9(A)(3)).
  const aObligation = piA * adjusted * timeB;
  const bObligation = piB * adjusted * timeA;
  let netFromA = aObligation - bObligation;

  // Ceiling: the shared result may never exceed what the net obligor would owe
  // as the nondomiciliary parent on the plain worksheet (9:315.9(A)(7)).
  if (p.boundary === "ceiling" && netFromA !== 0) {
    const obligorBasic = (netFromA > 0 ? piA : piB) * bcso;
    if (Math.abs(netFromA) > obligorBasic) {
      netFromA = Math.sign(netFromA) * obligorBasic;
    }
  }

  const fewer = Math.min(aDays, bDays);
  const step =
    p.graduated && aDays !== bDays && fewer >= p.graduated.from && fewer <= p.graduated.through
      ? (fewer - p.graduated.from + 1) / p.graduated.divisor
      : null;
  if (step !== null) {
    const sole = aDays < bDays ? piA * bcso : -piB * bcso;
    netFromA = sole - (sole - netFromA) * step;
  }

  return {
    netFromA,
    multiplier: p.multiplier,
    arpIdentity: netFromA > 0 ? "parent_a" : netFromA < 0 ? "parent_b" : "equal",
    band: step !== null ? "graduated" : "shared_custody",
    arpDays: Math.min(aDays, bDays),
    warnings,
    suppressLowIncome: true,
  };
};
