import { NJ_SCHEDULE, NJ_WITHHOLDING } from "./scale";

/**
 * New Jersey child support guidelines, Rule 5:6A and Appendix IX. Weekly amounts, whole dollars, and
 * shares to two decimals, as Appendix IX-B says.
 *
 * YEARLY: NJ_RESERVE, NJ_HOUSEHOLD, the withholding table and the child care credits each June 1.
 */
export const NJ_EFFECTIVE_DATE = "2026-06-01";
/** App. IX-A ¶ 7(h): 150% of the poverty guideline for one person, a week. */
export const NJ_RESERVE = 460;
/** App. IX-A ¶ 14(e): weekly net income for a household of 2 to 8. */
export const NJ_HOUSEHOLD = [832, 1051, 1269, 1488, 1706, 1925, 2143] as const;
/** The schedule stops at $180 and $3,600 of combined weekly net income. */
export const NJ_LOW = 180;
export const NJ_TOP = 3600;
/** The withholding table stops here, a week. */
export const NJ_TOP_GROSS = 5800;
/** Shared parenting: the equivalent of two overnights a week, 28% of the year. */
export const NJ_SHARED_NIGHTS = 104;

export interface NjParent {
  /** Weekly taxable income before taxes. */
  gross?: number;
  /** Children claimed for the federal child tax credit. */
  claims?: number;
  selfEmployed?: boolean;
  /** Weekly tax from the parent's own return or pay stub. Replaces the table. */
  tax?: number;
  retirement?: number;
  dues?: number;
  nonTaxable?: number;
  alimonyReceived?: number;
  alimonyPaid?: number;
  /** Alimony ordered before 2019 and still taxed the old way. */
  oldAlimony?: boolean;
  /** Weekly support for this parent's other children, by order or from their own worksheet. */
  otherChildren?: number;
  /** Social Security or similar paid for the child on this parent's record, a week. */
  childBenefit?: number;
  childCare?: number;
  insurance?: number;
  /** Regular health costs over $250 a child a year, and other costs the court approved, a week. */
  extras?: number;
}
export interface NjInputs {
  a: NjParent;
  b: NjParent;
  children: number;
  nightsB: number;
  /** People in the home where the children mostly live, and the other adults' weekly net income. */
  household?: number;
  otherAdults?: number;
}
type Who = "a" | "b";
const pos = (n: number | undefined) => Math.max(0, n ?? 0);
const whole = (n: number) => Math.floor(n + 0.5 + 1e-9) || 0;
const two = (n: number) => Math.floor(n * 100 + 0.5 + 1e-9) / 100;

export function njWithholding(gross: number, claims: number): number {
  if (gross < 100) return 0;
  const col = Math.min(8, Math.max(0, Math.floor(claims)));
  const last = NJ_WITHHOLDING.length - 1;
  const row = Math.floor((gross - 100) / 10);
  if (row <= last) return NJ_WITHHOLDING[row][col];
  /** Past the table: carried on at its last $1,000's rate. */
  const rate = (NJ_WITHHOLDING[last][col] - NJ_WITHHOLDING[last - 100][col]) / 1000;
  return whole(NJ_WITHHOLDING[last][col] + (gross - (NJ_TOP_GROSS - 10)) * rate);
}

/** App. IX-B line 8: $5 or more goes to the next row. The state's QuickCalc always reads the row below. */
export function njBasic(combined: number, children: number, row: "nearest" | "below" = "nearest") {
  const tens =
    row === "nearest" ? Math.floor(whole(combined) / 10 + 0.5) : Math.floor(combined / 10);
  const step = Math.min(NJ_TOP, Math.max(NJ_LOW, tens * 10));
  return NJ_SCHEDULE[(step - NJ_LOW) / 10][Math.min(6, Math.max(1, children)) - 1];
}

/** App. IX-E: a year's child care after the federal and New Jersey credits, back to a week. */
export function njChildCare(weekly: number, weeklyIncome: number, children: number): number {
  const year = weekly * 52;
  if (year <= 0) return 0;
  const income = weeklyIncome * 52;
  const cap = children > 1 ? 6000 : 3000;
  let percent = 50 - Math.max(0, Math.ceil((income - 15000) / 2000));
  if (income > 43000) percent = 35;
  if (income > 75000) percent = Math.max(20, 34 - Math.max(0, Math.ceil((income - 77000) / 2000)));
  /** The table prints $2,490 where 41% of $6,000 is $2,460. The page uses the printed figure. */
  const federal =
    year >= cap
      ? percent === 41 && cap === 6000
        ? 2490
        : (cap * percent) / 100
      : (year * percent) / 100;
  const state =
    income <= 50000
      ? 0.5
      : income <= 75000
        ? 0.4
        : income <= 100000
          ? 0.3
          : income <= 125000
            ? 0.2
            : income <= 150000
              ? 0.1
              : 0;
  return whole((year - federal - federal * state) / 52);
}

function income(p: NjParent, claims: number) {
  const received = pos(p.alimonyReceived);
  const paid = pos(p.alimonyPaid);
  const retirement = pos(p.retirement);
  const taxable = Math.max(0, pos(p.gross) - retirement + (p.oldAlimony ? received - paid : 0));
  let tax: number;
  if (p.tax != null) tax = pos(p.tax);
  else {
    tax = njWithholding(taxable, claims);
    /** App. IX-H notes: no payroll tax on taxed alimony, and the employer's half when self-employed. */
    if (p.oldAlimony) tax -= received * 0.0765;
    if (p.selfEmployed) tax += taxable <= 3548 ? taxable * 0.0765 : taxable * 0.0145 + 220;
    tax = whole(Math.max(0, tax));
  }
  const untaxed = pos(p.nonTaxable) + pos(p.childBenefit) + (p.oldAlimony ? 0 : received - paid);
  const before = Math.max(0, taxable - tax - pos(p.dues) + untaxed);
  return {
    taxable,
    tax,
    /** Line 6 without, and with, the deduction for other children. */
    before,
    net: Math.max(0, before - pos(p.otherChildren)),
    agi: Math.max(0, taxable + retirement + pos(p.nonTaxable)),
  };
}

export function calculateNj(i: NjInputs) {
  const nightsB = Math.min(365, Math.max(0, i.nightsB));
  const nights = { a: 365 - nightsB, b: nightsB };
  const home: Who = nights.a >= nights.b ? "a" : "b";
  const away: Who = home === "a" ? "b" : "a";
  const children = Math.min(6, Math.max(1, i.children));
  const claims = (w: Who) => i[w].claims ?? (w === home ? children : 0);
  const parents = { a: income(i.a, claims("a")), b: income(i.b, claims("b")) };
  const time = two(nights[away] / 365);

  const care = {
    a: njChildCare(pos(i.a.childCare), parents.a.agi, children),
    b: njChildCare(pos(i.b.childCare), parents.b.agi, children),
  };
  const direct = (w: Who) => care[w] + whole(pos(i[w].insurance)) + whole(pos(i[w].extras));
  const added = direct("a") + direct("b");
  const paid = whole(pos(i[away].childBenefit)) + direct(away);

  /** One worksheet, down to line 21 (sole) or line 29 (shared). */
  function worksheet(shared: boolean, deduct: boolean, row: "nearest" | "below") {
    const h = whole(deduct ? parents[home].net : parents[home].before);
    const w = whole(deduct ? parents[away].net : parents[away].before);
    const combined = h + w;
    const share = combined > 0 ? two(w / combined) : 0;
    const basic = njBasic(combined, children, row);
    const variable = whole(basic * time * 0.37);
    if (!shared) {
      const total = basic + added;
      const own = whole(total * share);
      return {
        combined,
        share,
        basic,
        fixed: 0,
        variable,
        own,
        homeOwn: whole(total * two(1 - share)),
        order: Math.max(0, own - paid - variable),
      };
    }
    const fixed = whole(basic * 0.38 * time * 2);
    const own = whole((basic + fixed) * share);
    return {
      combined,
      share,
      basic,
      fixed,
      variable,
      own,
      homeOwn: whole((basic + fixed) * two(1 - share)),
      order: own - fixed - variable + whole(added * share) - paid,
    };
  }

  function award(shared: boolean, row: "nearest" | "below") {
    const main = worksheet(shared, true, row);
    const plain = worksheet(shared, false, row);
    const others = pos(i.a.otherChildren) + pos(i.b.otherChildren) > 0;
    const guideline = others ? whole((main.order + plain.order) / 2) : main.order;
    const h = parents[home].net;
    const w = parents[away].net;
    let order = guideline;
    let reserve = false;
    if (guideline > 0 && w - guideline < NJ_RESERVE && h - main.homeOwn > NJ_RESERVE) {
      reserve = true;
      order = Math.min(guideline, Math.max(5, whole(w - NJ_RESERVE)));
    } else if (guideline < 0 && h + guideline < NJ_RESERVE) {
      reserve = true;
      order = Math.max(guideline, -Math.max(5, whole(h - NJ_RESERVE)));
    }
    return { main, plain, others, guideline, order, reserve };
  }

  const people = Math.max(2, Math.floor(i.household ?? children + 1));
  const threshold =
    people <= 8 ? NJ_HOUSEHOLD[people - 2] : NJ_HOUSEHOLD[6] + whole((people - 8) * (11360 / 52));
  const homeIncome = (order: number) => parents[home].net + pos(i.otherAdults) + Math.max(0, order);
  const enoughNights = nights[away] >= NJ_SHARED_NIGHTS;
  const joint = enoughNights ? award(true, "nearest") : undefined;
  /** Line 36: a home under the threshold goes back to the sole parenting worksheet. */
  const householdLow = joint != null && homeIncome(joint.order) < threshold;
  const shared = joint != null && !householdLow;
  const r = shared ? joint : award(false, "nearest");
  /** Line 20 note: under the same threshold, the credit for time is up to the court. */
  const creditOptional =
    !shared && r.main.variable > 0 && !r.reserve && homeIncome(r.order) < threshold;

  const quick = award(enoughNights, "below").order;
  return {
    parents,
    nights,
    home,
    away,
    time,
    care,
    added,
    paid,
    shared,
    ...r,
    joint: householdLow ? joint!.order : undefined,
    creditOptional,
    threshold,
    payer: r.order >= 0 ? away : home,
    support: Math.abs(r.order),
    /** With the state's QuickCalc's way of reading the schedule. */
    quick,
    aboveGross: (["a", "b"] as const).some(
      (w) => i[w].tax == null && parents[w].taxable >= NJ_TOP_GROSS,
    ),
    aboveNet: r.main.combined > NJ_TOP,
    /** The court sets $5 up to the $180 row. */
    courtOnly: r.main.combined < NJ_LOW,
    lowest: njBasic(NJ_LOW, children),
  };
}
