import { Paper, joinPdfs, M, W, type Run } from "./pdf-kit";
import { mine, myDays, other, reasonText, results, type Papers } from "./packet";
import { lineNotes, usd, worksheetPdf } from "./worksheet-pdf";
import { parentingDays } from "./worksheet-lines";
import { countyPetition } from "./county-fill";
import { asFiled, countyForm } from "./county-petition";
import { longDate, shortDate } from "./dates";

/**
 * The petition, affidavit and notice follow the state's own forms word for
 * word where they can: Tenn. Comp. R. & Regs. 1240-02-01-.01(2), .02 and .03,
 * set under T.C.A. § 36-5-406. The rule says to circle "Petitioner" or
 * "Respondent"; these print the one that applies.
 */

const BLANK = "______________";
const fill = (s: string, blank = BLANK): Run => (s.trim() ? { t: s, u: true } : { t: blank });

function parties(p: Papers) {
  const iAmPetitioner = p.myRole === "Petitioner";
  return {
    court: p.court,
    county: p.county,
    petitioner: iAmPetitioner ? p.myName : p.theirName,
    respondent: iAmPetitioner ? p.theirName : p.myName,
    docket: p.docket,
  };
}

export async function petition(p: Papers): Promise<Uint8Array> {
  const me = p.myRole;
  const r = results(p);
  const payerRole = p.payer === p.me ? me : other(me);
  const d = await Paper.start("Petition for Modification");
  d.preparer = p.myName;
  d.caption(parties(p));
  d.center("PETITION FOR MODIFICATION", 13);
  d.gap(8);
  d.p(
    `Comes the ${me}, and would respectfully show this Honorable Court that an order was entered herein whereby the ${payerRole} was ordered to pay support for the minor children:`,
    { first: 36 },
  );
  for (const c of p.children)
    d.p([fill(c.name), { t: ", DOB " }, fill(shortDate(c.dob))], { indent: 36, after: 2 });
  d.gap(6);
  const per = {
    monthly: "",
    semimonthly: "twice a month",
    biweekly: "every two weeks",
    weekly: "weekly",
  }[p.period];
  const amount: Run[] = [
    { t: "in the amount of " },
    { t: usd(r.monthly), u: true },
    { t: per ? ` monthly (${usd(p.orderAmount)} ${per}).` : " monthly." },
    {
      t: ` ${me} alleges that it is appropriate to modify child support for the following reason(s):`,
    },
  ];
  d.p(amount);
  // A health care need is its own basis. Without the 15 percent the petition
  // must not swear to a significant variance.
  const variance = r.variance.met && !r.noChange;
  const why = reasonText(p);
  d.p(
    variance
      ? [
          { t: why.replace(/\.$/, ""), u: true },
          {
            t: ", which results in a significant variance according to the child support guidelines.",
          },
        ]
      : [{ t: why, u: true }],
    { indent: 36 },
  );
  d.p([{ t: `WHEREFORE, ${me.toUpperCase()} PRAYS:`, b: true }]);
  [
    "That this petition be filed and proper process issue.",
    "That this Court modify the child support for said children in accordance with the State guidelines, including medical support, with support to be paid by income assignment to the state Central Collections unit for said children.",
    ...(p.askCosts ? [`That the ${other(me)} be ordered to pay the costs of this cause.`] : []),
    "For such other and further relief as this cause may require.",
  ].forEach((t, i) => d.p(t, { indent: 36, mark: `${i + 1}.` }));
  d.room(120);
  d.gap(20);
  d.line(W / 2, W / 2 - M, `${p.myName}, ${me}`);
  d.y -= 40;
  if (p.withholdAddress) {
    d.line(W / 2, W / 2 - M, `${me}'s Address and Phone`);
    d.y -= 44;
  } else {
    d.p([{ t: p.address.replace(/\n/g, ", ") }], { indent: W / 2 - M, after: 0 });
    if (p.phone) d.p(p.phone, { indent: W / 2 - M, after: 0 });
    d.p(`${me}'s Address and Phone`, { indent: W / 2 - M, size: 9.5, after: 20 });
  }
  d.sworn(
    `${p.myName}, being first duly sworn, affirms that he/she has read the foregoing petition, knows the contents of the petition, and that the petition is true and correct to the best of his/her knowledge, information and belief.`,
    me,
    p.myName,
    p.county,
  );
  return d.finish();
}

export async function affidavit(p: Papers): Promise<Uint8Array> {
  const me = p.myRole;
  const them = other(me).toLowerCase();
  const m = mine(p);
  const days = myDays(p);
  const r = results(p);
  const d = await Paper.start("Affidavit");
  d.preparer = p.myName;
  d.caption(parties(p));
  d.center("AFFIDAVIT", 13);
  d.gap(8);
  d.p(`Comes the ${me}, and being first duly sworn, states:`, { first: 36 });
  const n = (k: number, runs: Run[] | string) => d.p(runs, { indent: 24, mark: `${k}.` });

  const lead = (k: number, t: string) => {
    d.room(70);
    d.p(t, { indent: 24, mark: `${k}.`, after: 4 });
  };
  lead(1, "The child(ren) named in the petition reside with me:");
  const half = Math.abs(days.mine - days.theirs) < 0.5;
  d.box(!half && days.mine < days.theirs, "less than 50% of the time", 60);
  d.box(half, "exactly 50% of the time", 60);
  d.box(!half && days.mine > days.theirs, "more than 50% of the time", 60);
  d.gap(4);
  d.room(110);
  d.page.drawText("2.", { x: M + 4, y: d.y - 12, size: 12, font: d.f.serif });
  d.box(p.relation === "married", `I am married to the ${them}, but we are living separately.`, 42);
  d.box(p.relation === "never", `I have never been married to the ${them}.`, 42);
  const v = p.divorce;
  const divorced = p.relation === "divorced";
  d.box(
    divorced,
    divorced
      ? [
          { t: `I am divorced from the ${them} by order of the ` },
          fill(v.court),
          { t: " Court of " },
          fill(v.county),
          { t: " County, " },
          fill(v.state),
          { t: " (state), Docket number " },
          fill(v.docket),
          { t: ", effective date " },
          fill(longDate(v.date)),
          { t: "." },
        ]
      : `I am divorced from the ${them}.`,
    42,
  );
  d.gap(4);
  n(3, [
    { t: "The child(ren) spend " },
    { t: String(days.theirs), u: true },
    {
      t: ` days per year with the ${them}, with each day being more than twelve (12) consecutive hours in a twenty-four (24) hour period.`,
    },
  ]);
  n(4, [
    { t: "The most recent order for support of the child(ren) is from the " },
    fill(p.court),
    { t: " Court of " },
    fill(p.county),
    { t: " County, " },
    { t: "Tennessee", u: true },
    { t: " (state), Docket number " },
    fill(p.docket),
    { t: ", effective date " },
    fill(longDate(p.orderDate)),
    { t: ", in the amount of " },
    { t: usd(r.monthly), u: true },
    { t: " per month." },
  ]);
  const money = (x: number): Run => ({ t: usd(Math.round(x * 100) / 100), u: true });
  n(5, [
    { t: "I pay for the child(ren)'s medical insurance, at a cost of " },
    money(m.insurance),
    { t: " monthly." },
  ]);
  n(6, [
    { t: "I pay for the child(ren)'s dental insurance, at a cost of " },
    money(p.dental),
    { t: " monthly." },
  ]);
  n(7, [
    { t: "I pay for work-related child care for the child(ren) at a cost of " },
    money(m.childCare),
    { t: " monthly." },
  ]);
  n(8, [
    { t: "The deductible or co-pay for the child(ren)'s medical care is " },
    money(p.deductible),
    { t: " per " },
    { t: p.deductiblePer, u: true },
    { t: "." },
  ]);
  n(9, [
    { t: "I pay " },
    money(m.medical),
    { t: " per month for the child(ren)'s recurring medical expenses." },
  ]);
  n(10, [
    {
      t: "The child(ren) participate in the following enriching and/or extracurricular activities at a cost of ",
    },
    money(p.activities),
    { t: " monthly: " },
    fill(p.activitiesWhat || "none"),
  ]);
  n(11, [
    { t: "The child(ren) incur the following educational expenses at an average monthly cost of " },
    money(p.education),
    { t: ": " },
    fill(p.educationWhat || "none"),
  ]);
  n(12, [
    { t: "My average gross monthly income from all non-exempt sources is " },
    money(m.income),
    { t: "." },
  ]);
  n(13, [
    { t: "I am the legal parent of " },
    { t: String(p.otherInHome), u: true },
    { t: " other qualified minor children who live in my home 50% of the time or more." },
  ]);
  n(14, [
    { t: "I am the legal parent of " },
    { t: String(p.otherOutOfHome), u: true },
    {
      t: " minor children who live in my home less than 50% of the time. Over the last 12 months I have provided support for these children in the average amount of ",
    },
    money(p.otherOutOfHomePaid),
    { t: " monthly." },
  ]);
  d.room(210);
  d.gap(16);
  d.line(W / 2, W / 2 - M, `${p.myName}, ${me}`);
  d.y -= 46;
  d.p("Sworn to and subscribed before me this ____ day of ____________________, 20____.", {
    after: 26,
  });
  d.line(W / 2, W / 2 - M, "NOTARY PUBLIC / CLERK");
  d.y -= 36;
  d.p("My commission expires: ____________________");
  return d.finish();
}

export async function notice(p: Papers): Promise<Uint8Array> {
  const me = p.myRole;
  const them = other(me);
  const d = await Paper.start("Notice of Hearing");
  d.preparer = p.myName;
  d.caption(parties(p));
  d.center("NOTICE OF HEARING", 13);
  d.gap(8);
  d.p([{ t: `TO THE ${them.toUpperCase()}, ` }, { t: p.theirName, u: true }]);
  d.p(
    [
      { t: "Notice is hereby given to you, " },
      { t: p.theirName, u: true },
      {
        t: `, that the ${me} will appear before the Honorable ______________________, Referee / Judge of the `,
      },
      { t: p.court, u: true },
      { t: " Court for " },
      { t: p.county, u: true },
      {
        t: " County, Tennessee, on the ____ day of ______________, 20____ at ______ o'clock ____.m. You may be represented by a lawyer if you choose. This hearing will be held at the following place:",
      },
    ],
    { first: 36, after: 2 },
  );
  d.line(M, W - 2 * M);
  d.y -= 24;
  d.line(M, W - 2 * M);
  d.y -= 24;
  d.p(`The ${me} will be requesting the Court:`, { after: 4 });
  d.box(false, "Order support for the child(ren) listed in the attached Petition to Set Support.");
  d.box(
    false,
    "Enforce the order of support as set out in the attached Petition to Enforce Support.",
  );
  d.box(true, "Modify support as set out in the attached Petition to Modify Support.");
  d.p([
    {
      b: true,
      t: `IF YOU WANT TO TELL YOUR SIDE TO THE COURT, YOU MUST BE AT THE HEARING. BRING PROOF OF YOUR GROSS MONTHLY INCOME TO THE HEARING. IF YOU DO NOT COME TO THE HEARING, THE COURT WILL DECIDE BASED ONLY ON THE ${me.toUpperCase()}'S TESTIMONY AND MAY ISSUE AN ORDER GRANTING THE RELIEF SOUGHT IN THE PETITION.`,
    },
  ]);
  d.gap(8);
  d.line(W / 2, W / 2 - M, "CLERK");
  d.y -= 32;
  d.room(110);
  d.center("Certificate of Service", 12);
  d.p(
    `I certify that a copy of this Notice and Petition with any attachments was given to ${me} and was served on ${them} by mailing, return receipt requested, on the ____ day of ______________, 20____.`,
    { first: 36, after: 10 },
  );
  d.line(W / 2, W / 2 - M, "CLERK");
  return d.finish();
}

export async function sealedSheet(p: Papers): Promise<Uint8Array> {
  const d = await Paper.start("Filed under seal");
  d.preparer = p.myName;
  d.center("TO BE FILED UNDER SEAL", 14);
  d.center("T.C.A. § 36-5-101(c)(2)(B)(i)", 11, false);
  d.gap(8);
  d.caption(parties(p));
  d.center("NAMES, DATES AND PLACES OF BIRTH, SOCIAL SECURITY NUMBERS", 12);
  d.gap(10);
  const person = (role: string, name: string, dob: string) => {
    d.room(84);
    d.p([{ t: role, b: true }], { after: 2 });
    d.line(M, 220, "Full name", name);
    d.line(M + 236, W - 2 * M - 236, "Date of birth", dob);
    d.y -= 36;
    d.line(M, 220, "Place of birth");
    d.line(M + 236, W - 2 * M - 236, "Social Security number (write by hand)");
    d.y -= 44;
  };
  const pt = parties(p);
  person("Petitioner", pt.petitioner, "");
  person("Respondent", pt.respondent, "");
  p.children.forEach((c, i) => person(`Child ${i + 1}`, c.name, shortDate(c.dob)));
  return d.finish();
}

/** The state's worksheet, with the current order on Line 13. */
export function worksheet(p: Papers): Promise<Uint8Array> {
  const r = results(p);
  const order = <T>(a: T, b: T): [T, T] => (p.parentOne === "a" ? [a, b] : [b, a]);
  const days = parentingDays(p.calc);
  const notes = lineNotes(p.calc, r.lines);
  if (p.deviated)
    notes.push(
      "Line 13a is the presumptive amount from the worksheet for the current order, without the deviation. Rule 1240-02-04-.05(4).",
    );
  if (r.variance.payerFlips)
    notes.push(
      "Line 13c: the current order and Line 12 run in opposite directions, so the two amounts are added. Rule 1240-02-04-.05 does not say how to compare them.",
    );
  const [a, b] = p.me === "a" ? [p.myName, p.theirName] : [p.theirName, p.myName];
  return worksheetPdf({
    lines: r.lines,
    names: order(a, b),
    children: p.children.map((c) => ({
      name: c.name,
      dob: shortDate(c.dob),
      days: order(c.daysA ?? days.a, c.daysB ?? days.b),
    })),
    docket: p.docket,
    tcses: "",
    court: `${p.court} Court, ${p.county} County, Tennessee`,
    current: { column: p.payer === p.parentOne ? 0 : 1, variance: r.variance },
    notes,
    preparer: p.myName,
    title: p.myRole,
    selfPrepared: true,
  });
}

export type DocKey = "petition" | "affidavit" | "worksheet" | "notice" | "sealed";
type Doc = { key: DocKey; name: string; build: (p: Papers) => Promise<Uint8Array> };
const as =
  (build: Doc["build"]): Doc["build"] =>
  (p) =>
    build(asFiled(p));

/** The clerk's own petition where there is one, the state's wording where there is not. */
export const DOCS: Doc[] = [
  {
    key: "petition",
    name: "Petition",
    build: (p) => (countyForm(p) ? countyPetition : petition)(p),
  },
  { key: "affidavit", name: "Affidavit", build: as(affidavit) },
  { key: "worksheet", name: "Worksheet", build: as(worksheet) },
  { key: "notice", name: "Notice of hearing", build: as(notice) },
  { key: "sealed", name: "Sealed sheet", build: as(sealedSheet) },
];

/** In Davidson Circuit Court a judge sets the hearing by a show cause order, so there is no notice to fill in. */
export function docsFor(p: Papers): Doc[] {
  return DOCS.filter((d) => d.key !== "notice" || countyForm(p) !== "davidson");
}

export async function wholePacket(p: Papers): Promise<Uint8Array> {
  return joinPdfs(await Promise.all(docsFor(p).map((d) => d.build(p))));
}
