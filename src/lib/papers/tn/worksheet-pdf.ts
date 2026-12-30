import { rgb } from "pdf-lib";
import { calculate } from "@/lib/calc/calc";
import type { CaseCaption } from "@/lib/calc/share";
import type { CalcInputs } from "@/lib/calc/types";
import { BOTTOM, H, Paper, joinPdfs, printable } from "./pdf-kit";
import { typedCourtUsesStateForm } from "./counties";
import { stateForm } from "./state-form";
import type { Variance } from "./variance";
import { parentingDays, worksheetLines, type Pair, type WorksheetLines } from "./worksheet-lines";

export const usd = (n: number) =>
  `$${n.toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;

/** Everything on the page that is not a numbered line. Pairs run Parent 1, Parent 2. */
export interface Sheet {
  lines: WorksheetLines;
  names: [string, string];
  children: { name: string; dob: string; days: [number, number] }[];
  docket: string;
  tcses: string;
  court: string;
  /** The order now in place, in the column of the parent who pays it. */
  current?: { column: 0 | 1; variance: Variance };
  notes: string[];
  preparer: string;
  title: string;
  /** Say on each page that the parent filled it in with a free tool. */
  selfPrepared?: boolean;
  /** This sheet sits behind the state's own form and backs it up. */
  supporting?: boolean;
}

/** The worksheet to file: the state's own form first where the court asks for it. */
export async function worksheetToFile(s: Sheet, withStateForm: boolean): Promise<Uint8Array> {
  if (!withStateForm) return worksheetPdf(s);
  return joinPdfs(
    await Promise.all([stateForm(s), worksheetPdf({ ...s, supporting: true })]),
    "Child Support Worksheet",
  );
}

/** The worksheet for a calculation on its own: no current order, so Line 13 is blank. */
export function calculatorWorksheet(calc: CalcInputs, caption: CaseCaption): Promise<Uint8Array> {
  const aIsOne = caption.parentARole !== "father";
  const order = <T>(a: T, b: T): [T, T] => (aIsOne ? [a, b] : [b, a]);
  const lines = worksheetLines(calc, aIsOne ? 0 : 1, calculate(calc));
  const days = parentingDays(calc);
  const sheet: Sheet = {
    lines,
    names: order(calc.parentALabel, calc.parentBLabel),
    children: Array.from({ length: calc.numChildren }, (_, i) => {
      const k = caption.children[i];
      return {
        name: k?.name ?? "",
        dob: k?.dob ?? "",
        days: order(k?.daysWithA ?? days.a, k?.daysWithB ?? days.b),
      };
    }),
    docket: caption.docketNumber,
    tcses: "",
    court: caption.court,
    notes: [caption.narrativeOverride.trim(), ...lineNotes(calc, lines)].filter(Boolean),
    preparer: caption.preparedBy,
    title: "",
  };
  return worksheetToFile(sheet, typedCourtUsesStateForm(caption.court));
}

/** What Lines 12, 14 and 15 need said about them. */
export function lineNotes(c: CalcInputs, w: WorksheetLines): string[] {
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
  return out;
}

/** The state's worksheet as laid out in Rule 1240-02-04-.08(4), October 2021. */
export async function worksheetPdf(s: Sheet): Promise<Uint8Array> {
  const w = s.lines;
  const now = s.current;

  const d = await Paper.start(s.supporting ? "Supporting Worksheet" : "Child Support Worksheet");
  if (s.selfPrepared) d.preparer = s.preparer;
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
    draw(
      s.supporting
        ? "Supporting Worksheet, Current Lines"
        : "State of Tennessee - Child Support Worksheet",
      x.part,
      d.y,
      13,
      true,
    );
    draw(part, x.end - f.sans.widthOfTextAtSize(part, 8.5), d.y, 8.5);
    d.y -= 12;
  };

  // Page 1
  top("Rule 1240-02-04-.08(4)");
  head("Part I. Identification", false);
  const id = (label: string, value: string, tick?: string) => {
    rect(x.part, 196, 17);
    rect(196, x.end, 17);
    draw(label, x.part + 5, d.y - 11.5, 8);
    draw(value, 202, d.y - 11.5, 9);
    if (tick) draw(tick, x.end - 46, d.y - 11.5, 8.5, true);
    d.y -= 17;
  };
  id("Name of Mother or Parent 1", s.names[0], w.arp === 0 ? "ARP  X" : "PRP  X");
  id("Name of Father or Parent 2", s.names[1], w.arp === 1 ? "ARP  X" : "PRP  X");
  id("Name of non-parent Caretaker", "");
  id("TCSES case #", s.tcses);
  id("Docket #", s.docket);
  id("Court name", s.court);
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
  s.children.forEach((c) =>
    kidRow([
      c.name.length > 42 ? `${c.name.slice(0, 41)}.` : c.name,
      c.dob,
      String(c.days[0]),
      String(c.days[1]),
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
  top(s.docket ? `Docket # ${s.docket}` : "");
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
  row("", "Current order set by flat percentage? (N / Y)", now ? "N" : "", null);
  const inPayer = (n?: number): Pair =>
    now === undefined || n === undefined ? [null, null] : now.column === 0 ? [n, null] : [null, n];
  dollars("13a", "Current child support order amount", inPayer(now?.variance.current));
  dollars("13b", "Amount required for significant variance", inPayer(now?.variance.required));
  dollars("13c", "Actual variance, current order and PCSO", inPayer(now?.variance.actual));
  d.y -= 8;
  head("Part VI. Deviations and Final Child Support Order", true);
  dollars("14", "Deviations (specify below)", w.l14);
  row("15", "Adjusted for minimum order (Y/N)", w.l15 ? "Y" : "N", null);
  dollars("16", "Final Child Support Order (FCSO)", w.l16);
  dollars("17", "FCSO adjusted for federal benefit, Line 1a", w.l17);
  d.y -= 8;
  head("Comments, Calculations, or Rebuttals to Schedule", false);
  const lines: string[] = [];
  for (const t of s.notes.flatMap((n) => n.split(/\n+/))) {
    let cur = "";
    for (const word of printable(t).split(" ")) {
      if (f.sans.widthOfTextAtSize(`${cur} ${word}`, 8.5) > x.end - x.part - 14) {
        lines.push(cur);
        cur = word;
      } else cur = cur ? `${cur} ${word}` : word;
    }
    lines.push(cur);
  }
  // A long note carries on to another page rather than off the bottom of this one.
  const preparer = 50;
  for (let from = 0; from === 0 || from < lines.length; ) {
    const fits = Math.max(1, Math.floor((d.y - BOTTOM - preparer - 20) / 12));
    const here = lines.slice(from, from + fits);
    const boxH = Math.max(70, here.length * 12 + 12);
    rect(x.part, x.end, boxH);
    here.forEach((t, k) => draw(t, x.part + 6, d.y - 14 - k * 12));
    d.y -= boxH + 8;
    from += Math.max(here.length, 1);
    if (from < lines.length) {
      d.newPage();
      top(s.docket ? `Docket # ${s.docket}` : "");
      head("Comments, continued", false);
    }
  }
  head("Preparer's Use Only", false);
  rect(x.part, x.end, 24);
  draw(`Name: ${s.preparer}`, x.part + 6, d.y - 15);
  draw(`Title: ${s.title}`, x.a - 60, d.y - 15);
  draw("Date:", x.c - 20, d.y - 15);
  return d.finish();
}
