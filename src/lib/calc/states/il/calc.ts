import { IL_NET, IL_SCHEDULE } from "./scale";

/**
 * Illinois income shares, 750 ILCS 5/505, in the order and with the rounding of the state's estimator
 * (cscwebext.hfs.illinois.gov, v1.11.0). Public Act 104-733 changes shared care and the minimum on
 * January 1, 2027. The estimator still runs the older rules, so both are here.
 *
 * YEARLY: IL_POVERTY_ONE each January. scale.ts each spring, when HFS posts new tables.
 */
export const IL_EFFECTIVE_DATE = "2027-01-01";
/** The poverty guideline for one person, a month. */
export const IL_POVERTY_ONE = 1330;
/** § 505(a)(4)(G): under 133% of it, a parent is not ordered to share the premium. */
export const IL_INSURANCE_NET = 1768.9;
/** The tables stop here: gross for one parent, net for both. */
export const IL_TOP_GROSS = 30025;
export const IL_TOP_NET = 27375;
/** § 505(a)(3.8)(3), from 2027: fewer than 146 nights raises that parent's side. */
const RAISE: ReadonlyArray<readonly [nights: number, percent: number]> = [
  [140, 2],
  [135, 4],
  [130, 6],
  [125, 7],
  [120, 8],
  [115, 9],
  [110, 10],
];

export interface IlParent {
  gross?: number;
  /** Net from the parent's own taxes. Replaces the state's gross to net table. */
  net?: number;
  maintenanceReceived?: number;
  maintenancePaid?: number;
  /** Maintenance ordered before 2019 and still taxed the old way. */
  oldMaintenance?: boolean;
  /** Support paid under an order for other children, and how many. */
  otherOrders?: number;
  otherOrderChildren?: number;
  /** Other children this parent supports without an order. */
  otherChildren?: number;
  insurance?: number;
  childCare?: number;
}
export interface IlInputs {
  a: IlParent;
  b: IlParent;
  children: number;
  nightsA: number;
  /** The rules in force: through December 31, 2026, or from January 1, 2027. */
  rules: 2026 | 2027;
}
type Who = "a" | "b";
const other = (w: Who): Who => (w === "a" ? "b" : "a");
const pos = (n: number | undefined) => Math.max(0, n ?? 0);
const cents = (n: number) => Math.round(n * 100) / 100;
const four = (n: number) => Number(n.toFixed(4));
const col = (children: number) => Math.min(Math.max(children, 1), 6) - 1;

export function ilNet(gross: number, moreNights: boolean): number {
  if (gross < 325) return gross;
  const side = moreNights ? 0 : 1;
  if (gross < IL_TOP_GROSS) return IL_NET[Math.floor((gross - 325) / 50)][side];
  /** Past the table: carried on at its last $2,000's rate. The state's estimator stops. */
  const last = IL_NET.length - 1;
  const rate = (IL_NET[last][side] - IL_NET[last - 40][side]) / 2000;
  return cents(IL_NET[last][side] + (gross - IL_TOP_GROSS) * rate);
}

export function ilTable(net: number, children: number): number {
  /** Under $25 the estimator uses the minimum order. */
  if (net < 25) return Math.min(120, 40 * (col(children) + 1));
  const row = Math.min(IL_SCHEDULE.length - 1, Math.floor((net - 25) / 50));
  return IL_SCHEDULE[row][col(children)];
}

function income(p: IlParent, moreNights: boolean) {
  const received = pos(p.maintenanceReceived);
  const paid = pos(p.maintenancePaid);
  let gross = pos(p.gross) + (p.oldMaintenance ? received - paid : 0);
  if (gross < 1) gross = 0;
  const known = p.net != null;
  const start = known ? pos(p.net) : gross > 0 ? ilNet(gross, moreNights) : 0;
  const after = start + (p.oldMaintenance ? 0 : received - paid);
  const orders = pos(p.otherOrders);
  const home = Math.floor(pos(p.otherChildren));
  let family = home > 0 ? 0.75 * ilTable(Math.max(0, after - orders), home) : 0;
  /** With net under $875, orders and other children together take off no more than $120. */
  if (home > 0 && start < 875) family = Math.max(0, Math.min(family, 120 - orders));
  return { gross, known, start, family, net: Math.max(0, after - orders - family) };
}

export function calculateIl(i: IlInputs) {
  const nightsA = Math.min(365, Math.max(0, i.nightsA));
  const nights = { a: nightsA, b: 365 - nightsA };
  const home: Who = nights.a >= nights.b ? "a" : "b";
  const away = other(home);
  const parents = { a: income(i.a, home === "a"), b: income(i.b, home === "b") };
  const combined = parents.a.net + parents.b.net;
  const shareHome = combined > 0 ? four(parents[home].net / combined) : 0;
  const shareAway = combined > 0 ? four(1 - shareHome) : 0;
  const share = home === "a" ? { a: shareHome, b: shareAway } : { a: shareAway, b: shareHome };

  const shared = nights[away] >= (i.rules === 2027 ? 110 : 146);
  const basic = ilTable(combined, i.children);
  const obligor = i[away];
  const count =
    i.children +
    Math.floor(pos(obligor.otherOrderChildren)) +
    Math.floor(pos(obligor.otherChildren));
  const floor = i.rules === 2027 ? IL_POVERTY_ONE : IL_POVERTY_ONE * 0.75;
  /** A net figure alone says nothing about gross, so the minimum waits for a gross figure. */
  const grossKnown = !parents[away].known || pos(obligor.gross) > 0;
  const lowGross = grossKnown && parents[away].gross <= floor;
  const minimum = lowGross && !shared;

  function support(): { flow: number; own: Record<Who, number>; raise: number; capped: number } {
    const none = { own: { a: 0, b: 0 }, raise: 0, capped: 0 };
    const usual = cents(basic * share[away]);
    if (minimum) {
      if (parents[away].gross === 0 && parents[away].net === 0) return { flow: 0, ...none };
      const each = count <= 3 ? 40 : 120 / count;
      return { flow: cents(each * i.children), ...none };
    }
    if (!shared) return { flow: usual, ...none };
    const total = cents(basic * 1.5);
    const time = { [home]: four(nights[home] / 365), [away]: 0 } as Record<Who, number>;
    time[away] = four(1 - time[home]);
    const raise =
      i.rules === 2027 && nights[away] < 146 ? RAISE.find(([from]) => nights[away] >= from)![1] : 0;
    const owes = (w: Who) => cents(cents(total * share[w]) * time[other(w)]);
    const own = { a: owes("a"), b: owes("b") };
    own[away] = cents(own[away] * (1 + raise / 100));
    const flow = cents(own[away] - own[home]);
    /** § 505(a)(3.8)(3): never more than the basic guidelines would order. */
    const capped = raise > 0 && flow > usual ? flow : 0;
    return { flow: capped ? usual : flow, own, raise, capped };
  }
  const main = support();

  const premium = cents(pos(i.a.insurance) + pos(i.b.insurance));
  const insuranceApplies = premium > 0 && Math.min(parents.a.net, parents.b.net) > IL_INSURANCE_NET;
  /** What the parent with fewer nights owes for coverage the other buys, less the reverse. */
  const insurance = insuranceApplies
    ? cents(
        cents(pos(i[home].insurance) * share[away]) - cents(pos(i[away].insurance) * share[home]),
      )
    : 0;
  const total = cents(main.flow + insurance);
  const payer: Who = total === 0 ? (main.flow >= 0 ? away : home) : total > 0 ? away : home;

  const care = pos(i.a.childCare) + pos(i.b.childCare);
  const careShare = { a: cents(care * share.a), b: cents(care * share.b) };

  return {
    parents,
    nights,
    home,
    away,
    combined,
    share,
    basic,
    shared,
    minimum,
    floor,
    own: main.own,
    raise: main.raise,
    capped: main.capped,
    /** Before insurance. Positive: the parent with fewer nights owes. */
    flow: main.flow,
    premium,
    insuranceApplies,
    insurance,
    payer,
    support: Math.abs(total),
    care,
    careShare,
    aboveGross: (["a", "b"] as const).some(
      (w) => !parents[w].known && parents[w].gross >= IL_TOP_GROSS,
    ),
    aboveNet: combined >= IL_TOP_NET,
    /** The state's estimator gives no number here and leaves it to the court. */
    courtOnly: parents[away].net === 0 || (shared && combined < 875),
  };
}
