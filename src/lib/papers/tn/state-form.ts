import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { printable, W } from "./pdf-kit";
import type { Sheet } from "./worksheet-pdf";
import type { Pair, WorksheetLines } from "./worksheet-lines";

/**
 * The state's own two-page PDF worksheet, filled in:
 * tn.gov/content/dam/tn/human-services/documents/Tennessee_Child_Support_Worksheet.pdf
 *
 * The file was made in 2008 and its lines were not updated when the rule
 * changed in October 2021. It has no Line 3a, 4b, 5a, 5b, 6a, 6b or minimum
 * order, so those steps go in its Comments box and the numbers still follow
 * the current rule.
 */
const INK = rgb(0, 0, 0);
const MORE = "More is on the attached supporting worksheet.";
const SEE = "See the attached supporting worksheet.";
const cents = (n: number) =>
  n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** The steps of the current rule that this form has no line for. */
export function missingSteps(w: WorksheetLines): string[] {
  const out: string[] = [];
  const col = (c: number) => `Column ${c === 0 ? "A" : "B"}`;
  const has = (p: Pair) => (p[0] === null && p[1] === null ? null : p[0] === null ? 1 : 0);
  const of = (p: Pair) => cents(p[has(p)!]!);
  w.l3a.forEach((yes, c) => {
    if (yes)
      out.push(
        `Line 3a: ${col(c)} has means-tested income only${w.payer === c ? ", so support is $0" : ""}.`,
      );
  });
  const reserve = has(w.l4b);
  if (reserve !== null) {
    const without = (has(w.l6b) === null ? w.l4a : w.l6b)[reserve] ?? 0;
    const used = w.l4b[reserve]! < without ? ", the lower, so Line 7 uses it" : "";
    out.push(`Line 4b, with the self-support reserve: ${col(reserve)} $${of(w.l4b)}${used}.`);
  }
  if (has(w.l5a) !== null)
    out.push(`Line 5a, 68 days or fewer: adds $${of(w.l5a)}. Line 5b: $${of(w.l5b)}.`);
  if (has(w.l6a) !== null) {
    const owes = has(w.l6b)!;
    out.push(
      `Line 6a, 92 days or more: takes off $${of(w.l6a)}. Line 6b: ${owes === w.arp ? "" : `${col(owes)} `}$${of(w.l6b)}.`,
    );
  }
  if (reserve !== null)
    out.push(
      '"Low Income" is left blank: the current rule has no 7.5% test. Line 13b is 15% of Line 13a.',
    );
  if (w.l15) out.push("Line 15 is the $100 minimum order. Rule 1240-02-04-.04(12).");
  return out;
}

export async function stateForm(s: Sheet): Promise<Uint8Array> {
  const url = (await import("./forms/state-worksheet.pdf?inline")).default;
  const doc = await PDFDocument.load(
    Uint8Array.from(atob(url.slice(url.indexOf(",") + 1)), (c) => c.charCodeAt(0)),
  );
  doc.setTitle("Child Support Worksheet");
  const [one, two] = doc.getPages();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const w = s.lines;
  let page = one;

  const width = (t: string, size: number) => font.widthOfTextAtSize(t, size);
  /** Shrinks to its blank, and only then loses its end. The full words are on the supporting sheet. */
  const put = (raw: string, x0: number, x1: number, y: number, size = 8, right = false) => {
    let t = printable(raw).trim();
    if (!t) return;
    while (size > 5.5 && width(t, size) > x1 - x0) size -= 0.25;
    while (width(t, size) > x1 - x0) t = `${t.slice(0, -4)}...`;
    page.drawText(t, { x: right ? x1 - width(t, size) : x0, y: y - 0.8, size, font, color: INK });
  };
  type Col = [number, number];
  const pair = (v: Pair | [string, string], y: number, a: Col, b: Col) =>
    [a, b].forEach(([x0, x1], c) => {
      const n = v[c as 0 | 1];
      if (n !== null) put(typeof n === "number" ? cents(n) : n, x0, x1, y, 7.5, true);
    });
  const cross = (x: number, y: number) => put("X", x - 3, x + 4, y, 7);

  // Page 1
  put(s.names[0], 290, 433, 644.3);
  put(s.names[1], 290, 433, 636);
  put(s.tcses, 290, 433, 619.3);
  put(s.docket, 290, 433, 611);
  put(s.court, 290, 433, 602.8);
  // Columns PRP and ARP.
  cross(w.arp === 0 ? 476 : 449, 644.3);
  cross(w.arp === 1 ? 476 : 449, 636);
  s.children.forEach((c, k) => {
    const y = 561.6 - k * 8.5;
    put(c.name, 196, 313, y, 7.5);
    put(c.dob, 318, 361, y, 7.5);
    put(String(c.days[0]), 366, 408, y, 7.5, true);
    put(String(c.days[1]), 420, 462, y, 7.5, true);
  });
  const a1: Col = [375, 414];
  const b1: Col = [428, 468];
  (
    [
      [w.l1, 454.6],
      [w.l1a, 445.4],
      [w.l1b, 436.8],
      [w.l1c, 428.2],
      [w.l1d, 419.6],
      [w.l1e, 411.1],
      [w.l2, 402.5],
      [w.l4, 351.8],
      [w.l4a, 343.2],
      [w.l6a.some((v) => v !== null) ? (w.l6a.map((v) => v && -v) as Pair) : w.l5a, 309.5],
      [w.l7, 292.4],
    ] as [Pair, number][]
  ).forEach(([v, y]) => pair(v, y, a1, b1));
  put(cents(w.l2a), 321, 361, 394, 7.5, true);
  pair([w.l3[0]!.toFixed(2), w.l3[1]!.toFixed(2)], 385.4, [375, 403], [428, 457]);
  pair(
    [w.l5[0], w.l5[1]].map((d) => (d === null ? "" : String(d))) as [string, string],
    326,
    a1,
    b1,
  );

  // Page 2
  page = two;
  const a2: Col = [378, 416];
  const b2: Col = [429, 468.5];
  const c2: Col = [437, 471];
  (
    [
      [w.l8a, 657.1],
      [w.l8b, 648.3],
      [w.l8c, 639.8],
      [w.l9, 630.2],
      [w.l10, 613.1],
      [w.l11, 596],
    ] as [Pair, number][]
  ).forEach(([v, y]) => pair(v, y, a2, b2));
  pair(w.l12, 534.4, a2, c2);
  if (s.current) {
    put("N", 279, 287, 482.7);
    const { column, variance: v } = s.current;
    const mine = (n: number): Pair => (column === 0 ? [n, null] : [null, n]);
    pair(mine(v.current), 459.2, a2, c2);
    pair(mine(v.required), 442.7, a2, c2);
    pair(mine(v.actual), 419.8, a2, c2);
  }
  pair(w.l14, 375.5, a2, c2);
  pair(w.l16, 297.8, a2, c2);
  pair(w.l17, 284.9, a2, c2);

  /** Words onto the ruled lines of one box. Whole notes that do not fit give way to a pointer. */
  const box = (notes: string[], ys: number[]) => {
    const wrap = (t: string, size: number) => {
      const lines: string[] = [];
      let cur = "";
      for (const word of printable(t).split(/\s+/).filter(Boolean)) {
        if (cur && width(`${cur} ${word}`, size) > 324) {
          lines.push(cur);
          cur = word;
        } else cur = cur ? `${cur} ${word}` : word;
      }
      return cur ? [...lines, cur] : lines;
    };
    for (let n = notes.length; n >= 0; n--) {
      const t = [...notes.slice(0, n), ...(n === notes.length ? [] : [n ? MORE : SEE])].join(" ");
      for (const size of [7.5, 7, 6.5]) {
        const lines = wrap(t, size);
        if (lines.length > ys.length || lines.some((l) => width(l, size) > 326)) continue;
        lines.forEach((l, k) => put(l, 196, 522, ys[k], size));
        return;
      }
    }
  };
  // The supporting sheet's Line 14 is this form's Line 14. Its Line 15 is a step this form lacks.
  const deviation = s.notes.filter((n) => n.startsWith("Line 14"));
  const rest = s.notes.filter((n) => !/^Line 1[45]\b/.test(n));
  box(deviation, [341.5, 330.3, 318.3, 307]);
  const steps = missingSteps(w);
  const intro = steps.length
    ? "Follows the October 2021 rule. Steps with no line on this form are here and on the attached worksheet."
    : "Follows the October 2021 rule. The attached worksheet has that rule's lines.";
  box([intro, ...steps, ...rest], [240, 228.8, 216, 203.2]);
  put(s.preparer, 254, 440, 172.3);
  put(s.title, 254, 440, 160);

  if (s.selfPrepared) {
    const by = printable(`Prepared by ${s.preparer} with a free online form tool.`);
    for (const pg of [one, two])
      pg.drawText(by, {
        x: (W - width(by, 8.5)) / 2,
        y: 40,
        size: 8.5,
        font,
        color: rgb(0.3, 0.3, 0.3),
      });
  }
  return doc.save();
}
