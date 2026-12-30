import { mine, myDays, reasonText, results, type Papers } from "./packet";
import { dateParts, longDate, shortDate } from "./dates";

/**
 * The clerks' own petitions. Rutherford has one for the parent who pays and
 * one for the parent who is paid. Shelby has one for each court.
 */
export type CountyForm =
  | "davidson"
  | "rutherford-pays"
  | "rutherford-paid"
  | "shelby-circuit"
  | "shelby-chancery"
  | "shelby-juvenile";

/** Davidson's petition is printed for Circuit Court only. Rutherford's leaves the court blank. */
export function countyForm(p: Papers): CountyForm | null {
  if (p.county === "Davidson") return p.court === "Circuit" ? "davidson" : null;
  if (p.county === "Rutherford") return p.me === p.payer ? "rutherford-pays" : "rutherford-paid";
  if (p.county === "Shelby") {
    if (p.court === "Circuit") return "shelby-circuit";
    if (p.court === "Chancery") return "shelby-chancery";
    if (p.court === "Juvenile") return "shelby-juvenile";
  }
  return null;
}

/** Shelby's Chancery form keeps "Plaintiff" and "Defendant" as they are on the order. */
export function keepsRoles(p: Papers): boolean {
  const form = countyForm(p);
  return !form || form === "shelby-chancery";
}

/**
 * Does the state's hearing notice go in the packet? In Davidson Circuit Court
 * a judge's show cause order sets the hearing. Shelby's Circuit and Chancery
 * forms print their own notice, and its Juvenile Court sends a summons.
 */
export function stateNotice(p: Papers): boolean {
  const form = countyForm(p);
  return form !== "davidson" && !form?.startsWith("shelby");
}

/** Most of these call the parent who files "Petitioner," so the rest of the packet does too. */
export function asFiled(p: Papers): Papers {
  return keepsRoles(p) ? p : { ...p, myRole: "Petitioner" };
}

export type Ask = "increase" | "decrease" | "other";

/** What the petition asks for, against the amount in the order now. */
export function ask(p: Papers): Ask {
  const r = results(p);
  if (r.variance.payerFlips) return "other";
  const gap = r.lines.final - Math.round(r.monthly);
  return gap > 0 ? "increase" : gap < 0 ? "decrease" : "other";
}

export interface Answers {
  /** Words for a blank. An empty one stays blank to write by hand. */
  text: Record<string, string>;
  /** Boxes to tick. */
  tick: Record<string, boolean>;
  children: { name: string; dob: string }[];
  others: { name: string; dob: string }[];
}

const YES: Record<string, string> = { yes: "Yes", no: "No" };

function age(dob: string, today = new Date()): number {
  const [y, m, d] = dob.split("-").map(Number);
  const had = today.getMonth() + 1 > m || (today.getMonth() + 1 === m && today.getDate() >= d);
  return today.getFullYear() - y - (had ? 0 : 1);
}

const dollars = (x: number) =>
  x.toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2 });

/** One set of answers. Each form takes the ones it has a blank for. */
export function countyAnswers(input: Papers): Answers {
  const p: Papers = { ...input, myRole: "Petitioner" };
  const form = countyForm(p);
  const r = results(p);
  const x = p.countyExtra;
  const want = ask(p);
  const iPay = p.me === p.payer;
  const days = myDays(p);
  const equal = Math.abs(days.mine - days.theirs) < 0.5;
  const withMe = days.mine > days.theirs;
  const address = p.withholdAddress ? "" : p.address.replace(/\s*\n\s*/g, ", ");
  // Davidson's decrease line swears that the parent cannot pay. Only the
  // parent can say so. Without it, the request goes on the "Other" line.
  const unable = form === "davidson" && want === "decrease" && iPay && x.unableToPay;
  const plain = form === "davidson" && (want === "increase" || unable);
  const variance = r.variance.met && !r.noChange;
  const test = variance
    ? " There is a significant variance under the child support guidelines."
    : "";
  const why = reasonText(p) + test;
  const request = r.variance.payerFlips
    ? "Change which parent pays support"
    : want === "decrease"
      ? "Decrease support"
      : want === "increase"
        ? "Increase support"
        : "Provide for the children's health care needs";
  const them = form === "shelby-juvenile" ? "Defendant" : "Respondent";
  // The parent's own words stay as typed. Only ours follow the form's word for the other parent.
  const says =
    [
      reasonText({ ...p, detail: "" }).replaceAll("Respondent", them),
      reasonText({ ...p, reasons: [] }),
    ]
      .filter(Boolean)
      .join(" ") + test;
  const names = p.children.map((c) => `${c.name}, born ${shortDate(c.dob)}`).join("; ");
  const order = `The order of ${longDate(p.orderDate)} has the ${iPay ? "Petitioner" : them} pay ${dollars(r.monthly)} a month for ${names}.`;
  const guidelines =
    want === "other" ? request : `${request} to the amount the child support guidelines set`;
  const iAmPlaintiff = input.myRole === "Petitioner";
  const [year, month, day] = dateParts(p.orderDate);
  const wed = p.relation === "divorced" ? p.divorce : null;
  return {
    text: {
      plaintiff: iAmPlaintiff ? p.myName : p.theirName,
      defendant: iAmPlaintiff ? p.theirName : p.myName,
      changeOrder: `${guidelines}. ${order} ${says}`,
      represents: `${order} ${says}`,
      prays: `That the Court ${request[0].toLowerCase()}${request.slice(1)} in accordance with the child support guidelines, including medical support, with support paid by income assignment to the state Central Collections unit, and for general relief.`,
      county: p.county,
      childrenAt: equal
        ? "With each parent, equal time"
        : withMe
          ? address
          : x.theirAddress.replace(/\s*\n\s*/g, ", "),
      payeeOrderCourt: iPay ? "" : p.court,
      payeeOrderDate: iPay ? "" : longDate(p.orderDate),
      payerBecause: iPay
        ? `Petitioner pays support by order of this Court, ${longDate(p.orderDate)}`
        : "",
      seeksOther: want === "other" ? request : "",
      aChange: want === "decrease" ? "decrease" : want === "other" ? "change" : "",
      stillSpouse: { married: "Yes", divorced: "No", never: "Never married" }[p.relation],
      divorcedWhen: wed
        ? [longDate(wed.date), wed.county && `${wed.county} County`, wed.state]
            .filter(Boolean)
            .join(", ")
        : "",
      childrenAges: p.children
        .map((c) => `${c.name}, age ${age(c.dob)}, born ${shortDate(c.dob)}`)
        .join("; "),
      livingWithMe: `${equal || withMe ? "Yes" : "No"}, ${days.mine} days a year with me`,
      orderNow: "Yes",
      orderNowDetail: `${p.court} Court, ${dollars(r.monthly)} a month, No. ${p.docket}`,
      employed: x.myEmployer.trim() ? `Yes, ${x.myEmployer}` : "",
      earnings: `${dollars(mine(p).income)} a month before taxes`,
      othersAnswer: YES[x.others ?? ""] ?? "",
      supportsAnswer: YES[x.otherOrder ?? ""] ?? "",
      beforeAnswer: YES[x.marriedBefore ?? ""] ?? "",
      sinceAnswer: YES[x.marriedSince ?? ""] ?? "",
      orderDay: day,
      orderMonth: month,
      orderYear: year.slice(2),
      court: p.court,
      petitioner: p.myName,
      respondent: p.theirName,
      docket: p.docket,
      myCounty: x.myCounty,
      myAddress: address,
      myEmployer: x.myEmployer,
      myEmployerAddress: x.myEmployerAddress,
      myPhone: p.withholdAddress ? "" : p.phone,
      theirCounty: x.theirCounty,
      theirAddress: x.theirAddress,
      theirEmployer: x.theirEmployer,
      theirEmployerAddress: x.theirEmployerAddress,
      residesWith: equal
        ? "Petitioner and Respondent, equal time"
        : withMe
          ? "Petitioner"
          : "Respondent",
      residesAt: equal
        ? ""
        : withMe
          ? address && "Petitioner's address above"
          : x.theirAddress.trim() && "Respondent's address above",
      relationship: x.relationship,
      orderCourt: p.court,
      orderDate: longDate(p.orderDate),
      reason: why,
      increaseWhy: want === "increase" ? why : "",
      decreaseWhy: want === "decrease" ? why : "",
      otherWhy: want === "other" ? `${request}. ${why}` : "",
      otherSeeks: plain
        ? ""
        : `${request}. ${variance ? "Significant variance, Rule 1240-02-04-.05" : "T.C.A. § 36-5-101(g)(2)"}`,
      otherAsks: want === "other" ? request : "",
    },
    tick: {
      modify: true,
      davidsonModify: plain,
      courtOrder: true,
      payeeOrder: !iPay,
      payerOrder: iPay,
      up: want === "increase",
      down: want === "decrease",
      notUp: want !== "increase",
      increase: want === "increase",
      decrease: form === "davidson" ? unable : want === "decrease",
      other: form === "davidson" ? !plain : want === "other",
      askIncrease: want === "increase",
      askDecrease: want === "decrease",
      askOther: want === "other",
      othersYes: x.others === "yes",
      othersNo: x.others === "no",
      supportsYes: x.otherOrder === "yes",
      supportsNo: x.otherOrder === "no",
      beforeYes: x.marriedBefore === "yes",
      beforeNo: x.marriedBefore === "no",
      sinceYes: x.marriedSince === "yes",
      sinceNo: x.marriedSince === "no",
    },
    children: p.children.map((c) => ({ name: c.name, dob: shortDate(c.dob) })),
    others:
      x.others === "yes"
        ? x.otherChildren
            .filter((c) => c.name.trim() || c.dob)
            .map((c) => ({ name: c.name, dob: shortDate(c.dob) }))
        : [],
  };
}
