import { myDays, reasonText, results, type Papers } from "./packet";
import { longDate, shortDate } from "./dates";

/** The clerks' own petitions. Rutherford has one for the parent who pays and one for the parent who is paid. */
export type CountyForm = "davidson" | "rutherford-pays" | "rutherford-paid";

/** Davidson's petition is printed for Circuit Court only. Rutherford's leaves the court blank. */
export function countyForm(p: Papers): CountyForm | null {
  if (p.county === "Davidson") return p.court === "Circuit" ? "davidson" : null;
  if (p.county === "Rutherford") return p.me === p.payer ? "rutherford-pays" : "rutherford-paid";
  return null;
}

/** These petitions call the parent who files "Petitioner," so the rest of the packet does too. */
export function asFiled(p: Papers): Papers {
  return countyForm(p) ? { ...p, myRole: "Petitioner" } : p;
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

/** One set of answers. Each form takes the ones it has a blank for. */
export function countyAnswers(input: Papers): Answers {
  const p = asFiled(input);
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
  const why = `${reasonText(p)}${variance ? " There is a significant variance under the child support guidelines." : ""}`;
  const request = r.variance.payerFlips
    ? "Change which parent pays support"
    : want === "decrease"
      ? "Decrease support"
      : want === "increase"
        ? "Increase support"
        : "Provide for the children's health care needs";
  return {
    text: {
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
