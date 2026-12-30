import type { CalcInputs } from "@/lib/calc/types";
import { calculate } from "@/lib/calc/calc";
import { parentingDays, worksheetLines, type WorksheetLines } from "./worksheet-lines";
import { COVERED_COUNTIES } from "./counties";
import { significantVariance, toMonthly, type PayPeriod, type Variance } from "./variance";

export type Side = "a" | "b";
export type Role = "Petitioner" | "Respondent";
export const COURTS = ["Circuit", "Chancery", "Juvenile", "General Sessions"] as const;
export type Court = (typeof COURTS)[number];

/** Each reason is written as a fact the parent swears to, never as argument. */
export const REASONS = {
  my_income: "My income changed",
  their_income: "The other parent's income changed",
  child_care: "Child care cost changed",
  insurance: "Health insurance cost changed",
  aged_out: "A child is no longer covered",
  new_child: "Another child to support",
  days: "Court-ordered days changed",
  health_need: "A child's health care needs",
  other: "Something else",
} as const;
export type Reason = keyof typeof REASONS;

type Answer = "yes" | "no" | null;

/** What the clerks' own petitions ask and the state's does not. All of it can be left blank. */
export interface CountyExtra {
  myCounty: string;
  myEmployer: string;
  myEmployerAddress: string;
  relationship: string;
  theirCounty: string;
  theirAddress: string;
  theirEmployer: string;
  theirEmployerAddress: string;
  /** Davidson: "a change of circumstances which makes Petitioner unable to pay." */
  unableToPay: boolean;
  /** Rutherford asks these about the parent who pays. */
  others: Answer;
  otherChildren: { name: string; dob: string }[];
  otherOrder: Answer;
  marriedBefore: Answer;
  marriedSince: Answer;
}

export interface Papers {
  calc: CalcInputs;
  /** Which calculator parent is filing, and which one pays now. */
  me: Side;
  payer: Side;
  /** Which calculator parent goes in the "Mother or Parent 1" column. */
  parentOne: Side;
  orderAmount: number;
  period: PayPeriod;
  orderDate: string;
  /** Did the judge set an amount other than the worksheet's? */
  deviated: boolean;
  worksheetAmount: number;
  reasons: Reason[];
  detail: string;
  myRole: Role;
  myName: string;
  theirName: string;
  /** The petition asks that the other parent pay court costs, as the state form does. */
  askCosts: boolean;
  /** Does the state child support office handle the case? Only "no" is filled in. */
  stateOffice: "yes" | "no" | "unsure" | null;
  court: Court;
  county: string;
  docket: string;
  /** Days only when the calculator holds a different count for that child. */
  children: { name: string; dob: string; daysA?: number; daysB?: number }[];
  address: string;
  phone: string;
  withholdAddress: boolean;
  relation: "married" | "never" | "divorced";
  divorce: { court: string; county: string; state: string; docket: string; date: string };
  dental: number;
  deductible: number;
  deductiblePer: "visit" | "month" | "year";
  activities: number;
  activitiesWhat: string;
  education: number;
  educationWhat: string;
  otherInHome: number;
  otherOutOfHome: number;
  otherOutOfHomePaid: number;
  countyExtra: CountyExtra;
}

export function blankPapers(calc: CalcInputs): Papers {
  return {
    calc,
    me: "a",
    payer: "b",
    parentOne: "a",
    orderAmount: 0,
    period: "monthly",
    orderDate: "",
    deviated: false,
    worksheetAmount: 0,
    reasons: [],
    detail: "",
    myRole: "Petitioner",
    myName: "",
    theirName: "",
    askCosts: true,
    stateOffice: null,
    court: "Circuit",
    county: "",
    docket: "",
    children: Array.from({ length: calc.numChildren }, () => ({ name: "", dob: "" })),
    address: "",
    phone: "",
    withholdAddress: false,
    relation: "divorced",
    divorce: { court: "", county: "", state: "Tennessee", docket: "", date: "" },
    dental: 0,
    deductible: 0,
    deductiblePer: "visit",
    activities: 0,
    activitiesWhat: "",
    education: 0,
    educationWhat: "",
    otherInHome: 0,
    otherOutOfHome: 0,
    otherOutOfHomePaid: 0,
    countyExtra: {
      myCounty: "",
      myEmployer: "",
      myEmployerAddress: "",
      relationship: "",
      theirCounty: "",
      theirAddress: "",
      theirEmployer: "",
      theirEmployerAddress: "",
      unableToPay: false,
      others: null,
      otherChildren: Array.from({ length: 3 }, () => ({ name: "", dob: "" })),
      otherOrder: null,
      marriedBefore: null,
      marriedSince: null,
    },
  };
}

/** Orders set before this date used the old percentage guidelines (Rule .05(4)). */
export const INCOME_SHARES_START = "2005-01-18";

export interface Results {
  lines: WorksheetLines;
  variance: Variance;
  /** Amount in the current order, by the month. */
  monthly: number;
  /** T.C.A. § 36-5-101(g)(2): a health care need is its own basis. */
  healthNeed: boolean;
  /** The sworn petition can truthfully be filled in. */
  canFill: boolean;
  oldFormula: boolean;
  /** The new order would be the same dollar amount, as with a $100 minimum. */
  noChange: boolean;
}

export function results(p: Papers): Results {
  const columnOfA: 0 | 1 = p.parentOne === "a" ? 0 : 1;
  const lines = worksheetLines(p.calc, columnOfA, calculate(p.calc));
  const monthly = toMonthly(p.orderAmount, p.period);
  const payerColumn = p.payer === "a" ? columnOfA : columnOfA === 0 ? 1 : 0;
  const current = p.deviated ? p.worksheetAmount : monthly;
  // Rule .05(4) and Line 13c compare the presumptive amounts (Line 12), before
  // the $100 minimum and without deviations.
  const flips = lines.payer !== null && lines.payer !== payerColumn;
  const variance = significantVariance(current, lines.pcso, flips);
  const noChange = !flips && !p.deviated && Math.round(monthly) === lines.final;
  const healthNeed = p.reasons.includes("health_need");
  const oldFormula = !!p.orderDate && p.orderDate < INCOME_SHARES_START;
  return {
    lines,
    variance,
    monthly,
    healthNeed,
    oldFormula,
    noChange,
    canFill: !oldFormula && (healthNeed || (variance.met && !noChange)),
  };
}

export function myDays(p: Papers): { mine: number; theirs: number } {
  const d = parentingDays(p.calc);
  return p.me === "a" ? { mine: d.a, theirs: d.b } : { mine: d.b, theirs: d.a };
}

/** What the filing parent pays each month, from the calculator's own entries. */
export function mine(p: Papers) {
  const c = p.calc;
  const who = p.me === "a" ? "parent_a" : "parent_b";
  const o = calculate(c);
  const pi = p.me === "a" ? o.piA : o.piB;
  return {
    income: p.me === "a" ? c.parentAGrossMonthly : c.parentBGrossMonthly,
    insurance: c.healthPaidBy === who ? c.healthPremiumMonthly : 0,
    childCare: c.childcarePaidBy === who ? c.childcareMonthly : 0,
    medical:
      c.uninsuredMedicalPaidBy === who
        ? c.uninsuredMedicalMonthly
        : c.uninsuredMedicalPaidBy === "split_pro_rata"
          ? c.uninsuredMedicalMonthly * pi
          : 0,
  };
}

export function other(role: Role): Role {
  return role === "Petitioner" ? "Respondent" : "Petitioner";
}

/** The petition's "for the following reason(s)" lines. */
export function reasonText(p: Papers): string {
  const me = p.myRole;
  const them = other(me);
  const say: Record<Reason, string> = {
    my_income: `The ${me}'s gross income has changed since the order.`,
    their_income: `The ${them}'s gross income has changed since the order.`,
    child_care: "The cost of work-related child care has changed.",
    insurance: "The cost of the children's health insurance has changed.",
    aged_out: "A child named in the order is no longer covered by it.",
    new_child: "A parent is now legally responsible for, and is supporting, another child.",
    days: "The number of days the children spend with each parent under the court's order has changed.",
    health_need:
      "The child support order needs to provide for the children's health care needs. T.C.A. § 36-5-101(g)(2).",
    other: "",
  };
  const all = [...p.reasons.map((r) => say[r]), p.detail.trim()].filter(Boolean).join(" ");
  return all && !/[.!?]$/.test(all) ? `${all}.` : all;
}

export type Missing = { step: number; what: string };

/** Everything the petition cannot be sworn to without. */
export function missing(p: Papers): Missing[] {
  const out: Missing[] = [];
  const need = (step: number, ok: unknown, what: string) => {
    if (!ok) out.push({ step, what });
  };
  need(0, p.orderAmount > 0, "Amount in the order now");
  need(0, p.orderDate, "Date of the order");
  need(0, !p.deviated || p.worksheetAmount > 0, "Worksheet amount");
  need(1, p.reasons.length > 0, "What changed");
  need(1, !p.reasons.includes("other") || p.detail.trim(), "A sentence on what changed");
  need(2, p.myName.trim(), "Your name");
  need(2, p.theirName.trim(), "The other parent's name");
  need(2, p.county, "County");
  need(2, !p.county || COVERED_COUNTIES.includes(p.county), "A county these papers cover");
  need(2, p.docket.trim(), "Docket number");
  need(2, p.stateOffice, "Whether the state office handles your case");
  need(2, !p.stateOffice || p.stateOffice === "no", "The state office handles these cases");
  p.children.forEach((c, i) =>
    need(3, c.name.trim() && c.dob, `Child ${i + 1}: name and birth date`),
  );
  need(4, p.withholdAddress || p.address.trim(), "Your address");
  return out;
}
