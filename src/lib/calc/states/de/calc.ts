/**
 * Delaware Child Support Formula (Melson), Family Court Civil Rules 500 to 510, on the court's own Form 509 and its
 * instructions, Form 509i (Rev. 2/26), effective February 1, 2026. Monthly, on gross income, whole dollars.
 *
 * YEARLY: DE_2026 changes by each February 1.
 */
export const DE_EFFECTIVE_DATE = "2026-02-01";

export const DE_2026 = {
  /** Line 5. */
  selfSupport: 1600,
  /** Line 11: Line 10 × 420 + 380. */
  perHousehold: 380,
  perChild: 420,
  /** Line 3, wages and self-employment together. */
  socialSecurityMost: 15375,
  /** Line 16A: 10 times the self support allowance. */
  highIncome: 16000,
  /** One child, two or more. */
  minimum: [160, 240],
  /** Income assumed when a parent has no proof of income. */
  presumedIncome: 2390,
};

export interface DeParent {
  /** All gross income a month, with the two parts below in it. */
  gross?: number;
  /** The part not taxed by federal law. Not Social Security. */
  nontaxable?: number;
  selfEmployment?: number;
  /** Retirement contributions an employer requires, and ones a parent chooses. */
  pension?: number;
  savings?: number;
  /** Union dues, disability insurance, health insurance not for these children, alimony under an order. */
  deductions?: number;
  otherChildren?: boolean;
  /** Supports children in three or more households. */
  threeHouseholds?: boolean;
  childCare?: number;
  tuition?: number;
  /** Health insurance premium for a policy that covers these children. */
  insurance?: number;
}

export interface DeInputs {
  a: DeParent;
  b: DeParent;
  /** Children who live mostly with each parent, and children who live equally with both (164 or more nights in each). */
  withA: number;
  withB: number;
  shared: number;
  /** Overnights a year with the paying parent, when the children live with the other one. */
  nights?: number;
  /** In custody more than 180 days in a row, with no money to pay (Rule 506(c)). */
  incarcerated?: boolean;
  /** Social Security the children get on the paying parent's disability. Count it in that parent's income too. */
  benefits?: number;
  /** For the tests: line 3 the way the court's spreadsheet runs it. */
  asState?: boolean;
}

const pos = (n: number | undefined) => Math.max(0, n ?? 0);
const whole = (n: number) => Math.round(Number(n.toPrecision(13)));

/** Line 11. */
export const dePrimary = (children: number) =>
  children > 0 ? whole(children * DE_2026.perChild + DE_2026.perHousehold) : 0;

/** Line 17, percent. */
export const deSola = (children: number) =>
  children <= 1 ? 12 : children === 2 ? 17 : 21 + 2 * (children - 3);

/** Line 22A, percent. */
export function deTime(nights: number): number {
  if (nights >= 164) return 0;
  if (nights >= 125) return 30;
  return nights >= 80 ? 10 : 0;
}

function income(p: DeParent, asState = false) {
  const gross = whole(pos(p.gross));
  const nontaxable = whole(Math.min(pos(p.nontaxable), gross) * 0.25);
  const own = Math.min(pos(p.selfEmployment), gross);
  // Form 509i, Line 3: wages and self-employment together count up to the maximum. The spreadsheet leaves wages out.
  const wages = Math.max(0, gross - own - Math.min(pos(p.nontaxable), gross));
  const room = asState ? own : Math.max(0, DE_2026.socialSecurityMost - wages);
  const selfEmployment = whole(Math.min(own, room) * 0.07);
  // Line 4: contributions by choice count only up to 5% of gross, less what the job requires.
  const required = whole(pos(p.pension));
  const chosen = whole(Math.min(pos(p.savings), Math.max(0, gross * 0.05 - required)));
  const deductions = required + chosen + whole(pos(p.deductions));
  const afterSelf = Math.max(
    0,
    gross + nontaxable - selfEmployment - deductions - DE_2026.selfSupport,
  );
  const percent = p.otherChildren ? 70 : 100;
  const care = whole(pos(p.childCare));
  const tuition = whole(pos(p.tuition));
  const insurance = whole(pos(p.insurance) * (p.otherChildren ? 0.5 : 0.75));
  return {
    gross,
    nontaxable,
    selfEmployment,
    deductions,
    afterSelf,
    percent,
    available: whole((afterSelf * percent) / 100),
    itemized: care + tuition + insurance,
  };
}

export function calculateDe(i: DeInputs) {
  const parents = { a: income(i.a, i.asState), b: income(i.b, i.asState) };
  const homes = { a: i.withA + i.shared / 2, b: i.withB + i.shared / 2 };
  const children = i.withA + i.withB + i.shared;
  const total = parents.a.available + parents.b.available;
  const allowance = { a: dePrimary(homes.a), b: dePrimary(homes.b) };
  const need = allowance.a + allowance.b + parents.a.itemized + parents.b.itemized;
  // The court's spreadsheet carries line 9 to the whole percent.
  const part = (n: number) => (total > 0 ? whole((n / total) * 100) / 100 : 0);
  const share = { a: part(parents.a.available), b: part(parents.b.available) };

  const primary = { a: whole(need * share.a), b: whole(need * share.b) };
  const left = {
    a: Math.max(0, parents.a.available - primary.a),
    b: Math.max(0, parents.b.available - primary.b),
  };
  const excess =
    Math.max(0, left.a - DE_2026.highIncome) + Math.max(0, left.b - DE_2026.highIncome);
  const offset = whole(excess * 0.3);
  const solaPercent = deSola(children);
  const solaOf = (n: number) => whole((Math.max(0, n - offset) * solaPercent) / 100);
  const sola = { a: solaOf(left.a), b: solaOf(left.b) };
  const perChild = whole((sola.a + sola.b) / children);
  const kept = {
    a: whole(homes.a * perChild) + allowance.a,
    b: whole(homes.b * perChild) + allowance.b,
  };

  /** Shared or split: children live in both homes. */
  const both = homes.a > 0 && homes.b > 0;
  const side = (k: "a" | "b") => {
    const o = k === "a" ? "b" : "a";
    const gross = primary[k] + sola[k];
    const timePercent = both || homes[k] > 0 ? 0 : deTime(pos(i.nights));
    const time = whole((kept[o] * timePercent) / 100);
    const before = gross - kept[k] - parents[k].itemized - time;
    const most = whole((parents[k].available * (i[k].threeHouseholds ? 35 : 50)) / 100);
    return { gross, timePercent, time, before, most, net: Math.min(before, most) };
  };
  const sides = { a: side("a"), b: side("b") };
  const payer: "a" | "b" = both
    ? sides.a.before >= sides.b.before
      ? "a"
      : "b"
    : homes.a > 0
      ? "b"
      : "a";
  const me = sides[payer];
  const minimum = both ? 0 : DE_2026.minimum[children > 1 ? 1 : 0];
  const net = Math.max(0, me.net);
  let ordered = both ? (net < 50 ? 0 : net) : Math.max(net, minimum);
  if (i.incarcerated && !both) ordered = minimum / 2;
  const benefits = Math.min(whole(pos(i.benefits)), ordered);
  return {
    parents,
    homes,
    children,
    both,
    total,
    share,
    allowance,
    need,
    primary,
    left,
    offset,
    solaPercent,
    sola,
    perChild,
    kept,
    sides,
    payer,
    minimum,
    usedMinimum: !both && ordered === minimum && net < minimum,
    /** Shared or split, under $50: nothing is ordered (Rule 503(d)(5)). */
    tooSmall: both && net > 0 && net < 50,
    benefits,
    ordered,
    support: ordered - benefits,
  };
}
