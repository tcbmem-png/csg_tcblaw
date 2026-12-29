import { Paper, joinPdfs, printable, M, W, H, type Run } from "./pdf-kit";
import type { CalcInputs } from "@/lib/calc/types";
import type { CaseCaption } from "@/lib/calc/share";
import { blankPapers, mine, myDays, other, reasonText, results, type Papers } from "./packet";
import type { Pair, WorksheetLines } from "./worksheet-lines";
import { rgb } from "pdf-lib";

/**
 * The petition, affidavit and notice follow the state's own forms word for
 * word where they can: Tenn. Comp. R. & Regs. 1240-02-01-.01(2), .02 and .03,
 * set under T.C.A. § 36-5-406. The rule says to circle "Petitioner" or
 * "Respondent"; these print the one that applies.
 */

export const usd = (n: number) =>
  `$${n.toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;

export function longDate(iso: string): string {
  const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(iso);
  if (!m) return iso;
  const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];
  return `${months[+m[2] - 1]} ${+m[3]}, ${m[1]}`;
}
const shortDate = (iso: string) => {
  const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(iso);
  return m ? `${m[2]}/${m[3]}/${m[1]}` : iso;
};

const BLANK = "______________";
const fill = (s: string, blank = BLANK): Run => (s.trim() ? { t: s, u: true } : { t: blank });

function parties(p: Papers) {
  const iAmPetitioner = p.myRole === "Petitioner";
  return {
    court: p.court,
    county: p.county,
    exRel: p.exRel,
    petitioner: iAmPetitioner ? p.myName : p.theirName,
    respondent: iAmPetitioner ? p.theirName : p.myName,
    docket: p.docket,
    ivd: p.ivd,
  };
}

export async function petition(p: Papers): Promise<Uint8Array> {
  const me = p.myRole;
  const r = results(p);
  const payerRole = p.payer === p.me ? me : other(me);
  const d = await Paper.start("Petition for Modification");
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
    `That the ${other(me)} be ordered to pay the costs of this cause.`,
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

/** What differs when the calculator prints the worksheet with no case behind it. */
interface Alone {
  courtName: string;
  preparer: string;
  note: string;
}

/** The worksheet for a calculation on its own: no current order, so Part V stops at Line 12. */
export function calculatorWorksheet(calc: CalcInputs, caption: CaseCaption): Promise<Uint8Array> {
  const p = blankPapers(calc);
  p.parentOne = caption.parentARole === "father" ? "b" : "a";
  p.myName = calc.parentALabel;
  p.theirName = calc.parentBLabel;
  p.docket = caption.docketNumber;
  p.children = p.children.map((c, i) => {
    const k = caption.children[i];
    return k ? { name: k.name, dob: k.dob, daysA: k.daysWithA, daysB: k.daysWithB } : c;
  });
  return worksheet(p, {
    courtName: caption.court,
    preparer: caption.preparedBy,
    note: caption.narrativeOverride ?? "",
  });
}

/** The state's worksheet as laid out in Rule 1240-02-04-.08(4), October 2021. */
export async function worksheet(p: Papers, alone?: Alone): Promise<Uint8Array> {
  const r = results(p);
  const w = r.lines;
  const d = await Paper.start("Child Support Worksheet");
  const f = d.f;
  const x = { part: 40, no: 66, label: 78, a: 382, b: 446, c: 510, end: 572 };
  const rowH = 19;
  const grey = rgb(0.88, 0.88, 0.88);
  const draw = (t: string, px: number, py: number, size = 8.5, bold = false) =>
    d.page.drawText(printable(t), { x: px, y: py, size, font: bold ? f.sansBold : f.sans });
  const rightIn = (t: string, x1: number, py: number) =>
    draw(t, x1 - 5 - f.sans.widthOfTextAtSize(printable(t), 9), py, 9);
  const num = (n: number | null) =>
    n === null
      ? ""
      : n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const rect = (x0: number, x1: number, h: number, shade = false) =>
    d.page.drawRectangle({
      x: x0,
      y: d.y - h,
      width: x1 - x0,
      height: h,
      borderWidth: 0.6,
      borderColor: rgb(0, 0, 0),
      ...(shade ? { color: grey } : {}),
    });

  const head = (t: string, cols: boolean) => {
    const h = cols ? 30 : 18;
    rect(x.part, cols ? x.a : x.end, h, true);
    draw(t, x.part + 5, d.y - h / 2 - 3.5, 9.5, true);
    if (cols)
      (
        [
          ["Mother or", "Parent 1 / A", x.a, x.b],
          ["Father or", "Parent 2 / B", x.b, x.c],
          ["Non-parent", "Caretaker / C", x.c, x.end],
        ] as const
      ).forEach(([u, v, x0, x1]) => {
        rect(x0, x1, h, true);
        draw(u, x0 + 4, d.y - 12, 7.5, true);
        draw(v, x0 + 4, d.y - 23, 7.5, true);
      });
    d.y -= h;
  };
  type Cell = string | null;
  const row = (
    no: string,
    label: string,
    a: Cell,
    b: Cell,
    sign = "",
    c: Cell = null,
    h = rowH,
  ) => {
    rect(x.part, x.label, h);
    rect(x.label, x.a, h);
    draw(no, x.no - 20, d.y - h / 2 - 3);
    draw(label, x.label + 5, d.y - h / 2 - 3);
    (
      [
        [a, x.a, x.b],
        [b, x.b, x.c],
        [c, x.c, x.end],
      ] as const
    ).forEach(([v, x0, x1]) => {
      rect(x0, x1, h, v === null);
      if (v) {
        if (sign) draw(sign, x0 + 4, d.y - h / 2 - 3, 9);
        rightIn(v, x1, d.y - h / 2 - 3);
      }
    });
    d.y -= h;
  };
  const dollars = (no: string, label: string, v: Pair, sign = "$", keepBlank = false) =>
    row(
      no,
      label,
      v[0] === null ? (keepBlank ? "" : null) : num(v[0]),
      v[1] === null ? (keepBlank ? "" : null) : num(v[1]),
      sign,
    );

  const top = (part: string) => {
    d.y = H - 40;
    draw("State of Tennessee - Child Support Worksheet", x.part, d.y, 13, true);
    draw(part, x.end - f.sans.widthOfTextAtSize(part, 8.5), d.y, 8.5);
    d.y -= 12;
  };

  // Page 1
  top("Rule 1240-02-04-.08(4)");
  head("Part I. Identification", false);
  const one = p.parentOne === p.me ? p.myName : p.theirName;
  const two = p.parentOne === p.me ? p.theirName : p.myName;
  const id = (label: string, value: string, tick?: string) => {
    rect(x.part, 196, 17);
    rect(196, x.end, 17);
    draw(label, x.part + 5, d.y - 11.5, 8);
    draw(value, 202, d.y - 11.5, 9);
    if (tick) draw(tick, x.end - 46, d.y - 11.5, 8.5, true);
    d.y -= 17;
  };
  id("Name of Mother or Parent 1", one, w.arp === 0 ? "ARP  X" : "PRP  X");
  id("Name of Father or Parent 2", two, w.arp === 1 ? "ARP  X" : "PRP  X");
  id("Name of non-parent Caretaker", "");
  id("TCSES case #", p.ivd);
  id("Docket #", p.docket);
  id("Court name", alone ? alone.courtName : `${p.court} Court, ${p.county} County, Tennessee`);
  const cx = [x.part, 262, 340, 418, 496, x.end];
  const kidRow = (v: string[], bold = false) => {
    v.forEach((t, k) => {
      rect(cx[k], cx[k + 1], 16, bold);
      draw(t, cx[k] + 5, d.y - 11, 8, bold);
    });
    d.y -= 16;
  };
  kidRow(
    [
      "Name(s) of Child(ren)",
      "Date of birth",
      "Days, Parent 1",
      "Days, Parent 2",
      "Days, caretaker",
    ],
    true,
  );
  const dm = myDays(p);
  const oneIsMe = p.parentOne === p.me;
  const [d1, d2] = oneIsMe ? [dm.mine, dm.theirs] : [dm.theirs, dm.mine];
  p.children.forEach((c) =>
    kidRow([
      c.name.length > 42 ? `${c.name.slice(0, 41)}.` : c.name,
      shortDate(c.dob),
      String(p.parentOne === "a" ? (c.daysA ?? d1) : (c.daysB ?? d1)),
      String(p.parentOne === "a" ? (c.daysB ?? d2) : (c.daysA ?? d2)),
      "",
    ]),
  );
  d.y -= 8;
  head("Part II. Adjusted Gross Income", true);
  dollars("1", "Monthly Gross Income", w.l1);
  dollars("1a", "Federal benefit for child", w.l1a, "+");
  dollars("1b", "Self-employment tax paid", w.l1b, "-");
  dollars("1c", "Subtotal", w.l1c);
  dollars("1d", "Credit for In-Home Children", w.l1d, "-");
  dollars("1e", "Credit for Not In Home Children", w.l1e, "-");
  dollars("2", "Adjusted Gross Income (AGI)", w.l2);
  row("2a", "Combined Adjusted Gross Income", num(w.l2a), null, "$");
  row(
    "3",
    "Percentage Share of Income (PI)",
    `${w.l3[0]!.toFixed(2)} %`,
    `${w.l3[1]!.toFixed(2)} %`,
  );
  row("3a", "Means-tested Income only (Y/N)", w.l3a[0] ? "Y" : "N", w.l3a[1] ? "Y" : "N");
  d.y -= 8;
  head("Part III. Parents' Share of BCSO", true);
  dollars("4", "BCSO allotted to primary parent's household", w.l4);
  dollars("4a", "Share of BCSO owed to primary parent", w.l4a);
  dollars("4b", "BCSO if Self Support Reserve (SSR) is applied", w.l4b);
  row(
    "5",
    "ARP parent's average parenting time (days)",
    w.l5[0] === null ? null : String(w.l5[0]),
    w.l5[1] === null ? null : String(w.l5[1]),
  );
  dollars("5a", "Parenting time adjustment (68 or less days)", w.l5a);
  dollars("5b", "Adjusted BCSO (68 or less days)", w.l5b);
  dollars("6a", "Parenting time adjustment (92 or more days)", w.l6a);
  dollars("6b", "Adjusted BCSO (92 or more days)", w.l6b);
  dollars("7", "Calculated BCSO", w.l7);

  // Page 2
  d.newPage();
  top(p.docket ? `Docket # ${p.docket}` : "");
  head("Part IV. Additional Expenses", true);
  dollars("8a", "Children's portion of health insurance premium", w.l8a);
  dollars("8b", "Recurring Uninsured Medical Expenses", w.l8b);
  dollars("8c", "Work-related childcare", w.l8c);
  dollars("9", "Total expenses", w.l9);
  dollars("10", "Share of additional expenses owed", w.l10);
  dollars("11", "Adjusted Support Obligation (ASO)", w.l11);
  d.y -= 8;
  head("Part V. Presumptive Child Support / Modification of Current Support", true);
  dollars("12", "Presumptive Child Support Order (PCSO)", w.l12);
  row("", "Current order set by flat percentage? (N / Y)", alone ? "" : "N", null);
  const payerCol = p.payer === p.parentOne ? 0 : 1;
  const inPayer = (n: number): Pair =>
    alone ? [null, null] : payerCol === 0 ? [n, null] : [null, n];
  dollars("13a", "Current child support order amount", inPayer(r.variance.current));
  dollars("13b", "Amount required for significant variance", inPayer(r.variance.required));
  dollars("13c", "Actual variance, current order and PCSO", inPayer(r.variance.actual));
  d.y -= 8;
  head("Part VI. Deviations and Final Child Support Order", true);
  dollars("14", "Deviations (specify below)", w.l14);
  row("15", "Adjusted for minimum order (Y/N)", w.l15 ? "Y" : "N", null);
  dollars("16", "Final Child Support Order (FCSO)", w.l16);
  dollars("17", "FCSO adjusted for federal benefit, Line 1a", w.l17);
  d.y -= 8;
  head("Comments, Calculations, or Rebuttals to Schedule", false);
  const notes = comments(p, w, !alone && r.variance.payerFlips);
  if (alone?.note.trim()) notes.unshift(alone.note.trim());
  const lines: string[] = [];
  for (const t of notes) {
    let cur = "";
    for (const word of printable(t).split(" ")) {
      if (f.sans.widthOfTextAtSize(`${cur} ${word}`, 8.5) > x.end - x.part - 14) {
        lines.push(cur);
        cur = word;
      } else cur = cur ? `${cur} ${word}` : word;
    }
    lines.push(cur);
  }
  const boxH = Math.max(70, lines.length * 12 + 12);
  rect(x.part, x.end, boxH);
  lines.forEach((t, k) => draw(t, x.part + 6, d.y - 14 - k * 12));
  d.y -= boxH + 8;
  head("Preparer's Use Only", false);
  rect(x.part, x.end, 24);
  draw(`Name: ${alone ? alone.preparer : p.myName}`, x.part + 6, d.y - 15);
  draw(`Title: ${alone ? "" : p.myRole}`, x.a - 60, d.y - 15);
  draw("Date:", x.c - 20, d.y - 15);
  return d.finish();
}

export function comments(p: Papers, w: WorksheetLines, flips: boolean): string[] {
  const c = p.calc;
  const out: string[] = [];
  if (c.includePrivateSchool && c.privateSchoolReason.trim())
    out.push(`Line 14, private school: ${c.privateSchoolReason.trim()}`);
  if (c.includeSpecialExpenses && c.specialExpensesReason.trim())
    out.push(`Line 14, special expenses: ${c.specialExpensesReason.trim()}`);
  if (w.capped)
    out.push(
      `Line 12 is held to the statutory threshold. Before the threshold it was ${usd(w.pcsoUncapped)}. Rule 1240-02-04-.07(2)(g).`,
    );
  if (w.l15) out.push("Line 15: minimum order of $100. Rule 1240-02-04-.04(12).");
  if (p.deviated)
    out.push(
      "Line 13a is the presumptive amount from the worksheet for the current order, without the deviation. Rule 1240-02-04-.05(4).",
    );
  if (flips)
    out.push(
      "Line 13c: the current order and Line 12 run in opposite directions, so the two amounts are added.",
    );
  return out;
}

export type DocKey = "petition" | "affidavit" | "worksheet" | "notice" | "sealed";
export const DOCS: { key: DocKey; name: string; build: (p: Papers) => Promise<Uint8Array> }[] = [
  { key: "petition", name: "Petition", build: petition },
  { key: "affidavit", name: "Affidavit", build: affidavit },
  { key: "worksheet", name: "Worksheet", build: worksheet },
  { key: "notice", name: "Notice of hearing", build: notice },
  { key: "sealed", name: "Sealed sheet", build: sealedSheet },
];

export async function wholePacket(p: Papers): Promise<Uint8Array> {
  return joinPdfs(await Promise.all(DOCS.map((d) => d.build(p))));
}
