/**
 * Oregon child support, OAR 137-050-0700 to 137-050-0765: both parents' adjusted
 * income on one scale, a self-support reserve, and a parenting time credit.
 */
import { OR_SCALE } from "./scale";

/** Rules and scale as amended July 1, 2026, read December 29, 2026. */
export const OR_EFFECTIVE_DATE = "2026-07-01";
/** OAR 137-050-0745: 130 percent of the 2026 poverty guideline for one, a month. */
export const OR_RESERVE = 1729;
/** OAR 137-050-0750: full-time work at the highest Oregon minimum wage, $16.80 from July 1, 2026. */
export const OR_HIGHEST_MINIMUM = 2912;
/** OAR 137-050-0755. */
export const OR_MINIMUM = 100;
/** OAR 137-050-0725: the scale stops here, combined, a month. */
export const OR_TOP = 30000;

const cents = (n: number) => Math.round(n * 100 + 1e-6) / 100;
const dollars = (n: number) => Math.floor(n + 0.5 + 1e-9);
const pos = (n: number | undefined) => Math.max(0, n ?? 0);

export function orScale(monthly: number, children: number): number {
  const n = Math.min(10, Math.floor(pos(children)));
  if (n === 0) return 0;
  const income = Math.min(OR_TOP, pos(monthly));
  const row = income < 1001 ? 0 : Math.floor((income - 1001) / 50) + 1;
  return OR_SCALE[Math.min(row, OR_SCALE.length - 1)][n - 1];
}

/** OAR 137-050-0730(7): the share of the scale amount a parent is credited with. */
export function orCreditPercent(nights: number): number {
  const share = Math.min(365, pos(nights)) / 365;
  const raw = 1 / (1 + Math.exp(-7.14 * (share - 0.5))) - 0.0274 + 2 * 0.0274 * share;
  return Math.max(0, Math.round(raw * 10000)) / 100;
}

export interface OrParent {
  gross?: number;
  /** Spousal support owed to this parent, by anyone. */
  spousalIn?: number;
  /** Spousal support this parent owes, to anyone. */
  spousalOut?: number;
  unionDues?: number;
  /** This parent's own health coverage. */
  ownCoverage?: number;
  /** Minor children who are not in this case. */
  otherChildren?: number;
  childCare?: number;
  /** Coverage for the children is available through this parent. */
  covers?: boolean;
  /** What it costs this parent to enroll the children. */
  premium?: number;
  /** Social Security or veterans' benefits paid for the children on this parent's record. */
  benefits?: number;
}

export interface OrInputs {
  a: OrParent;
  b: OrParent;
  children: number;
  /** Overnights a year with Parent A, averaged across the children. */
  nightsWithA: number;
  /** OAR 137-050-0755(2): the paying parent is excepted from the $100 minimum. */
  minimumExcepted?: boolean;
}

export interface OrIncome {
  /** Before the deduction for other children. */
  modified: number;
  otherChildren: number;
  adjusted: number;
  /** Left after the self-support reserve. */
  available: number;
}

export interface OrObligation {
  /** Share of the scale amount, before and after the reserve. */
  share: number;
  basic: number;
  childCare: number;
  /** Share of the children's premium. */
  health: number;
  credit: number;
  childCarePaid: number;
  premiumPaid: number;
  net: number;
}

export interface OrOutputs {
  a: OrIncome;
  b: OrIncome;
  combined: number;
  /** Percent, to the hundredth. */
  percentA: number;
  percentB: number;
  scale: number;
  creditPercentA: number;
  creditPercentB: number;
  forA: OrObligation;
  forB: OrObligation;
  payer: "a" | "b" | null;
  /** Cash child support. */
  cash: number;
  benefits: number;
  /** The most the parents can be asked to spend on coverage. */
  reasonable: number;
  covered: boolean;
  tooDear: boolean;
  /** Coverage left out because that parent earns too little to be ordered to buy it. */
  notOrdered: boolean;
  cashMedical: number;
  minimumApplied: boolean;
  total: number;
  overTop: boolean;
}

export function orIncome(p: OrParent, jointChildren: number): OrIncome {
  const modified = Math.max(
    0,
    pos(p.gross) + pos(p.spousalIn) - pos(p.spousalOut) - pos(p.unionDues) - pos(p.ownCoverage),
  );
  const others = Math.floor(pos(p.otherChildren));
  const all = jointChildren + others;
  const otherChildren = others ? cents((orScale(modified, all) / all) * others) : 0;
  const adjusted = cents(Math.max(0, modified - otherChildren));
  return { modified, otherChildren, adjusted, available: cents(pos(adjusted - OR_RESERVE)) };
}

export function calculateOr(i: OrInputs): OrOutputs {
  const children = Math.min(10, Math.floor(pos(i.children)));
  const a = orIncome(i.a, children);
  const b = orIncome(i.b, children);
  const combined = a.adjusted + b.adjusted;
  const percentA = combined > 0 ? Math.round((a.adjusted / combined) * 10000) / 100 : 0;
  const percentB = combined > 0 ? Math.round((100 - percentA) * 100) / 100 : 0;
  const scale = combined > 0 ? orScale(combined, children) : 0;

  const care = pos(i.a.childCare) + pos(i.b.childCare);
  const part = (who: OrIncome, percent: number) => {
    const share = cents((scale * percent) / 100);
    const basic = Math.min(share, who.available);
    const childCare = Math.min(cents((care * percent) / 100), cents(who.available - basic));
    // 137-050-0750: four percent of income, and no more than is left.
    const limit =
      who.adjusted <= OR_HIGHEST_MINIMUM
        ? 0
        : Math.min(cents(who.adjusted * 0.04), cents(who.available - basic - childCare));
    return { share, basic, childCare, limit };
  };
  const pa = part(a, percentA);
  const pb = part(b, percentB);

  const reasonable = cents(pa.limit + pb.limit);
  // 137-050-0750(6): a parent at or under that wage provides coverage only when it is free.
  const provides = (p: OrParent, n: OrIncome) =>
    !!p.covers && (n.adjusted > OR_HIGHEST_MINIMUM || pos(p.premium) === 0);
  const usesA = provides(i.a, a);
  const usesB = provides(i.b, b);
  const premiumA = usesA ? pos(i.a.premium) : 0;
  const premiumB = usesB ? pos(i.b.premium) : 0;
  const premiums = premiumA + premiumB;
  const offered = usesA || usesB;
  const tooDear = offered && premiums > reasonable;
  const covered = offered && !tooDear;
  const health = (limit: number) =>
    covered && reasonable > 0 ? cents((premiums * limit) / reasonable) : 0;

  const nightsA = Math.min(365, pos(i.nightsWithA));
  const creditPercentA = orCreditPercent(nightsA);
  const creditPercentB = orCreditPercent(365 - nightsA);
  const owe = (p: typeof pa, percent: number, paid: number, premium: number): OrObligation => {
    const o = {
      share: p.share,
      basic: p.basic,
      childCare: p.childCare,
      health: health(p.limit),
      credit: cents((scale * percent) / 100),
      childCarePaid: paid,
      premiumPaid: covered ? premium : 0,
    };
    const net = o.basic + o.childCare + o.health - o.credit - o.childCarePaid - o.premiumPaid;
    return { ...o, net: cents(net) };
  };
  const forA = owe(pa, creditPercentA, pos(i.a.childCare), premiumA);
  const forB = owe(pb, creditPercentB, pos(i.b.childCare), premiumB);

  const most = Math.max(forA.net, forB.net);
  let payer: "a" | "b" | null = null;
  if (children && combined > 0 && forA.net !== forB.net) payer = forA.net > forB.net ? "a" : "b";
  const limit = payer === "a" ? pa.limit : pb.limit;
  let cashMedical = payer && !covered ? dollars(limit) : 0;
  let cash = payer ? dollars(pos(most)) : 0;
  const minimumApplied =
    !!payer && nightsA !== 182.5 && !i.minimumExcepted && cash + cashMedical < OR_MINIMUM;
  if (minimumApplied) cash = OR_MINIMUM - cashMedical;
  // 137-050-0740: dollar for dollar, from cash support first and then cash medical.
  const paid = payer ? pos((payer === "a" ? i.a : i.b).benefits) : 0;
  const benefits = Math.min(paid, cash + cashMedical);
  cashMedical -= Math.max(0, benefits - cash);
  cash = Math.max(0, cash - benefits);

  return {
    a,
    b,
    combined,
    percentA,
    percentB,
    scale,
    creditPercentA,
    creditPercentB,
    forA,
    forB,
    payer,
    cash,
    benefits,
    reasonable,
    covered,
    tooDear,
    notOrdered: (!!i.a.covers && !usesA) || (!!i.b.covers && !usesB),
    cashMedical,
    minimumApplied,
    total: cash + cashMedical,
    overTop: combined > OR_TOP,
  };
}
