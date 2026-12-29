/**
 * Iowa Court Rules, chapter 9 (effective January 1, 2026): net monthly incomes on the schedule in rule 9.26, worked line
 * by line on the grids in rule 9.14.
 *
 * YEARLY: federal taxes come from TX_TAX and IA_FEDERAL, and the Iowa rate from IA_STATE. All change each January.
 */
import { TX_TAX } from "../tx/calc";
import { IA_FIRST, IA_MEDICAL, IA_STEPS } from "./scale";

export const IA_EFFECTIVE_DATE = "2026-01-01";
/** The schedule stops here. Above it a court decides, and this row is the least (rule 9.26, note 3). */
export const IA_TOP = 30000;
/** Area A: only the paying parent's income counts. */
export const IA_AREA_A = 1250;
/** Area B ends here, by number of children. */
export const IA_AREA_B = [1800, 2200, 2550, 2550, 2650];
/** Least support after the visitation credit, by number of children (rule 9.9). */
export const IA_FLOOR = [50, 75, 100, 100, 100];
/** No child care tax credit is assumed below this gross monthly income (rule 9.11A(1)(b)). */
export const IA_CARE_INCOME = [3750, 4550, 5000, 5500, 6250, 6900];
/** Rule 9.8: other children, percent of gross and the most a month. */
const DEPENDENTS = [
  [0, 0],
  [0.08, 800],
  [0.12, 1200],
  [0.14, 1400],
  [0.15, 1500],
  [0.16, 1600],
] as const;

type Brackets = ReadonlyArray<readonly [number, number]>;
/** Rev. Proc. 2026-35, § 3.01, Tables 2 and 4, and § 3.15 (2027). Single is TX_TAX. */
export const IA_FEDERAL: Record<"hoh" | "separate", { deduction: number; brackets: Brackets }> = {
  hoh: {
    deduction: 24925,
    brackets: [
      [0, 0.1],
      [18250, 0.12],
      [69650, 0.22],
      [109100, 0.24],
      [208300, 0.32],
      [264550, 0.35],
      [661350, 0.37],
    ],
  },
  separate: {
    deduction: 16600,
    brackets: [
      [0, 0.1],
      [12800, 0.12],
      [52025, 0.22],
      [109125, 0.24],
      [208325, 0.32],
      [264550, 0.35],
      [396825, 0.37],
    ],
  },
};
/** Flat rate on federal taxable income, less $40 a person and $40 more for a head of household. */
export const IA_STATE = { rate: 0.038, credit: 40 };

export interface IaParent {
  gross?: number;
  selfEmployed?: boolean;
  married?: boolean;
  /** Taxes a month, if known. Left out, they are worked out under rule 9.6. */
  taxes?: number;
  /** Spousal support a month, not taxed. */
  supportReceived?: number;
  supportPaid?: number;
  /** Other children the parent must support, with no court order. */
  otherChildren?: number;
  /** Child support and cash medical paid under other orders. */
  otherOrders?: number;
  /** Union dues, required licenses and half the other children's health insurance. */
  otherDeductions?: number;
  /** The children's part of a health insurance premium this parent is ordered to carry. */
  insurance?: number;
}

export interface IaInputs {
  a: IaParent;
  b: IaParent;
  children: number;
  care: "a" | "b" | "joint";
  /** Joint care: how many of the children Parent A claims on taxes. Parent B claims the rest. */
  claimedByA?: number;
  /** Court-ordered overnights with the paying parent. */
  nights?: number;
  /** The court orders cash medical support because neither parent has affordable insurance. */
  cashMedical?: boolean;
  /** Child care the parent with the children pays, a month. */
  childCare?: number;
  childrenInCare?: number;
  /** The paying parent's only income is SSI. */
  ssiOnly?: boolean;
}

const pos = (n: number | undefined) => Math.max(0, n ?? 0);
const cents = (n: number) => Math.round(Number((n * 100).toPrecision(13))) / 100;
const col = (children: number) => Math.min(Math.max(children, 1), 5) - 1;
const step = (c: string) => (c >= "A" && c <= "C" ? c.charCodeAt(0) - 29 : Number.parseInt(c, 36));

const COLUMNS = IA_STEPS.map((steps, i) => {
  const out = [IA_FIRST[i]];
  for (const c of steps) out.push(out[out.length - 1] + step(c));
  return out;
});
export const IA_ROWS = COLUMNS[0].length;

/** The schedule prints $100 rows to $800, then $50 rows, on whole dollars. */
export function iaBasic(income: number, children: number): number {
  const n = Math.min(Math.round(pos(income)), IA_TOP);
  const row = n <= 800 ? Math.max(0, Math.ceil(n / 100) - 1) : 7 + Math.ceil((n - 800) / 50);
  return COLUMNS[col(children)][row];
}

export function iaArea(income: number, children: number): "A" | "B" | "C" {
  const n = Math.round(pos(income));
  if (n <= IA_AREA_A) return "A";
  return n <= IA_AREA_B[col(children)] ? "B" : "C";
}

/** Percent of gross income for cash medical support, by preliminary net income. Nothing in Area A. */
export function iaMedicalPercent(net: number, children: number): number {
  const n = Math.round(pos(net));
  if (n <= IA_AREA_A) return 0;
  return IA_MEDICAL[Math.ceil((n - IA_AREA_A) / 50) - 1]?.[col(children)] ?? 5;
}

/** Rule 9.6, a month: payroll, federal and Iowa income tax. No child tax credit, which the rule does not mention. */
export function iaTaxes(p: IaParent, headOfHousehold: boolean, dependents: number) {
  const year = pos(p.gross) * 12;
  const earned = p.selfEmployed ? year * 0.9235 : year;
  const payroll =
    Math.min(earned, TX_TAX.socialSecurityWageBase) * (p.selfEmployed ? 0.124 : 0.062) +
    earned * (p.selfEmployed ? 0.029 : 0.0145);
  const table = p.married
    ? IA_FEDERAL.separate
    : headOfHousehold
      ? IA_FEDERAL.hoh
      : { deduction: TX_TAX.standardDeduction, brackets: TX_TAX.brackets };
  const taxable = Math.max(0, year - (p.selfEmployed ? payroll / 2 : 0) - table.deduction);
  let federal = 0;
  table.brackets.forEach(([from, rate], i) => {
    const to = table.brackets[i + 1]?.[0] ?? Infinity;
    if (taxable > from) federal += (Math.min(taxable, to) - from) * rate;
  });
  const people = 1 + (headOfHousehold && !p.married ? 1 : 0) + dependents;
  const state = Math.max(0, taxable * IA_STATE.rate - people * IA_STATE.credit);
  return {
    federal: cents(federal / 12),
    state: cents(state / 12),
    payroll: cents(payroll / 12),
  };
}

function income(p: IaParent, headOfHousehold: boolean, dependents: number) {
  const gross = Math.max(0, pos(p.gross) + pos(p.supportReceived) - pos(p.supportPaid));
  const t = iaTaxes(p, headOfHousehold, dependents);
  const figured = cents(t.federal + t.state + t.payroll);
  const taxes = p.taxes === undefined ? figured : pos(p.taxes);
  const [rate, most] = DEPENDENTS[Math.min(Math.trunc(pos(p.otherChildren)), 5)];
  const others = Math.min(cents(gross * rate), most);
  const net = Math.max(
    0,
    cents(gross - taxes - others - pos(p.otherOrders) - pos(p.otherDeductions)),
  );
  return { gross, taxes, figured, others, net };
}

export function iaCredit(nights: number): number {
  if (nights >= 167) return 0.25;
  if (nights >= 148) return 0.2;
  return nights >= 128 ? 0.15 : 0;
}

export function calculateIa(i: IaInputs) {
  const joint = i.care === "joint";
  /** The parent with the children, or Parent A when care is shared equally. */
  const home = i.care === "b" ? "b" : "a";
  const away = home === "a" ? "b" : "a";
  const c = col(i.children);
  const claimed = joint
    ? Math.min(Math.trunc(pos(i.claimedByA ?? Math.ceil(i.children / 2))), i.children)
    : i.children;
  const h = income(i[home], true, claimed);
  const n = income(i[away], joint, joint ? i.children - claimed : 0);
  const parents = { [home]: h, [away]: n } as Record<"a" | "b", typeof h>;

  const percent = !joint && i.cashMedical ? iaMedicalPercent(n.net, i.children) : 0;
  const cash = cents((n.gross * percent) / 100);
  const netAway = Math.max(0, cents(n.net - cash));
  const combined = cents(h.net + netAway);
  const share = combined > 0 ? netAway / combined : joint ? 0.5 : 1;
  const together = iaBasic(combined, i.children);
  const overTop = Math.round(combined) > IA_TOP;
  const base = { parents, percent, cash, netAway, combined, share, together, overTop };

  if (joint) {
    // Rule 9.14(3). No low-income step, and no insurance step if either parent is in Area A.
    const low = [h.net, netAway].some((x) => iaArea(x, i.children) === "A");
    const owes = (s: number, theirs: number | undefined) => {
      const support = cents(together * s * 1.5 * 0.5);
      const insurance = low ? 0 : cents(pos(theirs) * s);
      return { support, insurance, total: cents(support + insurance) };
    };
    const a = owes(1 - share, i.b.insurance);
    const b = owes(share, i.a.insurance);
    const net = cents(a.total - b.total);
    return {
      ...base,
      kind: "joint" as const,
      a,
      b,
      payer: net > 0 ? ("a" as const) : ("b" as const),
      total: Math.round(Math.abs(net)),
    };
  }

  const area = iaArea(netAway, i.children);
  const alone = area === "C" ? null : iaBasic(netAway, i.children);
  const shareOf = area === "A" ? null : cents(together * share);
  const basic = Math.min(alone ?? Infinity, shareOf ?? Infinity);
  const insured = area !== "A";
  const added = insured ? cents(pos(i[home].insurance) * share) : 0;
  const taken = insured ? cents(pos(i[away].insurance) * (1 - share)) : 0;
  const beforeCredit = Math.max(0, cents(basic + added - taken));
  const rate = iaCredit(pos(i.nights));
  const credit = cents(basic * rate);
  const guideline = rate > 0 ? Math.max(IA_FLOOR[c], cents(beforeCredit - credit)) : beforeCredit;

  // Rule 9.11A: child care, only when the paying parent is out of the shaded area.
  let care = null;
  if (area === "C" && pos(i.childCare) > 0) {
    const year = pos(i.childCare) * 12;
    const least = IA_CARE_INCOME[Math.min(Math.max(i.children, 1), 6) - 1];
    const most = (i.childrenInCare ?? i.children) > 1 ? 6000 : 3000;
    const taxCredit = h.gross < least ? 0 : cents(Math.min(year, most) * 0.25);
    const monthly = cents((year - taxCredit) / 12);
    const left = Math.max(0, cents(netAway - guideline));
    const careShare = h.net + left > 0 ? left / (h.net + left) : 0;
    const byShare = cents(monthly * careShare);
    const room = Math.max(
      0,
      cents((n.gross - n.taxes) * 0.5 - pos(i[away].insurance) - cash - guideline),
    );
    care = { taxCredit, monthly, careShare, byShare, room, added: Math.min(byShare, room) };
  }
  const total = i.ssiOnly ? 0 : Math.round(cents(guideline + (care?.added ?? 0)));
  return {
    ...base,
    kind: "sole" as const,
    payer: away as "a" | "b",
    area,
    alone,
    shareOf,
    basic,
    added,
    taken,
    rate,
    credit,
    guideline,
    care,
    total,
  };
}
