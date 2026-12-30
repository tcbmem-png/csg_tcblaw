import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";

export const W = 612;
export const H = 792;
export const M = 72;
export const BOTTOM = 64;
const INK = rgb(0, 0, 0);

// The built-in PDF fonts cover Western European letters. Anything else loses
// its accent, and a letter with no plain form becomes a blank to fill by hand.
const KEEP = /[\x20-\x7E\xA0-\xFF\u2013\u2014\u2018\u2019\u201C\u201D]/;
export function printable(s: string): string {
  return [...s.replace(/[\t\n\r]+/g, " ")]
    .map((c) =>
      KEEP.test(c) ? c : [...c.normalize("NFD")].filter((x) => KEEP.test(x)).join("") || "_",
    )
    .join("");
}

export type Run = { t: string; b?: boolean; u?: boolean };

export interface Fonts {
  serif: PDFFont;
  bold: PDFFont;
  sans: PDFFont;
  sansBold: PDFFont;
}

/** pdf-lib measures with kerning but draws without it, so words would drift together. */
const textWidth = (font: PDFFont, t: string, size: number) =>
  [...t].reduce((n, ch) => n + font.widthOfTextAtSize(ch, size), 0);

/** One court paper: flowing text, blanks, and blocks that never split. */
export class Paper {
  page!: PDFPage;
  y = 0;
  private constructor(
    readonly doc: PDFDocument,
    readonly f: Fonts,
    readonly title: string,
  ) {
    this.newPage();
  }

  static async start(title: string): Promise<Paper> {
    const doc = await PDFDocument.create();
    doc.setTitle(title);
    const [serif, bold, sans, sansBold] = await Promise.all(
      [
        StandardFonts.TimesRoman,
        StandardFonts.TimesRomanBold,
        StandardFonts.Helvetica,
        StandardFonts.HelveticaBold,
      ].map((n) => doc.embedFont(n)),
    );
    return new Paper(doc, { serif, bold, sans, sansBold }, title);
  }

  private docket = "";
  /** Who filled the paper in, printed under the page number. */
  preparer = "";

  newPage() {
    this.page = this.doc.addPage([W, H]);
    this.y = H - 56;
  }

  room(h: number) {
    if (this.y - h < BOTTOM) this.newPage();
  }

  gap(h = 10) {
    this.y -= h;
  }

  center(t: string, size = 12, bold = true) {
    this.room(size * 1.4);
    const font = bold ? this.f.bold : this.f.serif;
    for (const line of this.wrap([{ t, b: bold }], size, W - 2 * M)) {
      const s = line.map((r) => r.t).join("");
      this.page.drawText(s, {
        x: (W - font.widthOfTextAtSize(s, size)) / 2,
        y: this.y - size,
        size,
        font,
        color: INK,
      });
      this.y -= size * 1.35;
    }
  }

  private wrap(runs: Run[], size: number, width: number, first = 0): Run[][] {
    const lines: Run[][] = [];
    let line: Run[] = [];
    let used = first;
    for (const r of runs) {
      const font = r.b ? this.f.bold : this.f.serif;
      for (const word of printable(r.t).split(/(?<= )/)) {
        if (!word) continue;
        const w = textWidth(font, word.trimEnd(), size);
        if (used + w > width && line.length) {
          lines.push(line);
          line = [];
          used = 0;
        }
        line.push({ ...r, t: word });
        used += textWidth(font, word, size);
      }
    }
    if (line.length) lines.push(line);
    return lines;
  }

  height(runs: Run[] | string, o: { size?: number; indent?: number; first?: number } = {}): number {
    const size = o.size ?? 12;
    const list = typeof runs === "string" ? [{ t: runs }] : runs;
    return this.wrap(list, size, W - 2 * M - (o.indent ?? 0), o.first ?? 0).length * size * 1.4;
  }

  /** A paragraph. A short one moves to the next page whole. */
  p(
    runs: Run[] | string,
    o: { size?: number; indent?: number; first?: number; after?: number; mark?: string } = {},
  ) {
    const size = o.size ?? 12;
    const lead = size * 1.4;
    const x0 = M + (o.indent ?? 0);
    const list = typeof runs === "string" ? [{ t: runs }] : runs;
    const lines = this.wrap(list, size, W - 2 * M - (o.indent ?? 0), o.first ?? 0);
    this.room(Math.min(lines.length, 6) * lead);
    lines.forEach((line, i) => {
      this.room(lead);
      if (i === 0 && o.mark)
        this.page.drawText(o.mark, {
          x: x0 - 20,
          y: this.y - size,
          size,
          font: this.f.serif,
          color: INK,
        });
      let x = x0 + (i === 0 ? (o.first ?? 0) : 0);
      for (const r of line) {
        const font = r.b ? this.f.bold : this.f.serif;
        const w = textWidth(font, r.t, size);
        this.page.drawText(r.t, { x, y: this.y - size, size, font, color: INK });
        if (r.u) {
          const uw = textWidth(font, r.t.trimEnd(), size);
          this.page.drawLine({
            start: { x, y: this.y - size - 2 },
            end: { x: x + uw, y: this.y - size - 2 },
            thickness: 0.6,
          });
        }
        x += w;
      }
      this.y -= lead;
    });
    this.y -= o.after ?? 8;
  }

  /** A tick box and its text. */
  box(on: boolean, runs: Run[] | string, indent = 40) {
    const size = 12;
    const h = this.height(runs, { indent });
    this.room(h);
    const x = M + indent - 18;
    const y = this.y - size + 0.5;
    this.page.drawRectangle({ x, y, width: 9, height: 9, borderWidth: 0.8, borderColor: INK });
    if (on) {
      this.page.drawLine({
        start: { x: x + 1.5, y: y + 1.5 },
        end: { x: x + 7.5, y: y + 7.5 },
        thickness: 1.3,
      });
      this.page.drawLine({
        start: { x: x + 1.5, y: y + 7.5 },
        end: { x: x + 7.5, y: y + 1.5 },
        thickness: 1.3,
      });
    }
    this.p(runs, { indent, after: 4 });
  }

  line(x: number, width: number, label?: string, value?: string) {
    if (value)
      this.page.drawText(printable(value), {
        x: x + 2,
        y: this.y - 11,
        size: 12,
        font: this.f.serif,
        color: INK,
      });
    this.page.drawLine({
      start: { x, y: this.y - 14 },
      end: { x: x + width, y: this.y - 14 },
      thickness: 0.7,
    });
    if (label)
      this.page.drawText(printable(label), {
        x,
        y: this.y - 26,
        size: 9.5,
        font: this.f.serif,
        color: INK,
      });
  }

  /** Court, parties and docket number. */
  caption(c: {
    court: string;
    county: string;
    petitioner: string;
    respondent: string;
    docket: string;
  }) {
    this.center(
      `IN THE ${c.court.toUpperCase()} COURT OF ${c.county.toUpperCase()} COUNTY, TENNESSEE`,
    );
    this.gap(14);
    this.docket = printable(c.docket);
    const top = this.y;
    const mid = 330;
    const left = (t: string, bold = false, indent = 0) => {
      for (const line of this.wrap([{ t, b: bold }], 12, mid - M - 20 - indent)) {
        const s = line.map((r) => r.t).join("");
        this.page.drawText(s, {
          x: M + indent,
          y: this.y - 12,
          size: 12,
          font: bold ? this.f.bold : this.f.serif,
          color: INK,
        });
        this.y -= 16;
      }
    };
    left(c.petitioner, true);
    left("Petitioner,", false, 36);
    this.y -= 4;
    left("v.");
    this.y -= 4;
    left(c.respondent, true);
    left("Respondent.", false, 36);
    this.page.drawLine({
      start: { x: mid - 8, y: top },
      end: { x: mid - 8, y: this.y - 2 },
      thickness: 0.7,
    });
    const right = (t: string, y: number) =>
      this.page.drawText(printable(t), { x: mid + 8, y, size: 12, font: this.f.serif, color: INK });
    right(`Docket No. ${c.docket}`, top - 34);
    this.y -= 20;
  }

  /** The sworn part and the notary or clerk's part, kept on one page. */
  sworn(oath: string, who: string, name: string, county: string) {
    const h = this.height(oath) + 196;
    this.room(h);
    this.p(`STATE OF TENNESSEE`, { after: 0 });
    this.p(`COUNTY OF ${county.toUpperCase() || "____________________"}`, { after: 10 });
    this.p(oath, { after: 26 });
    this.line(W / 2, W / 2 - M, `${name}, ${who}`);
    this.y -= 46;
    this.p("Sworn to and subscribed before me this ____ day of ____________________, 20____.", {
      after: 26,
    });
    this.line(W / 2, W / 2 - M, "NOTARY PUBLIC / CLERK");
    this.y -= 36;
    this.p("My commission expires: ____________________", { after: 0 });
  }

  async finish(): Promise<Uint8Array> {
    const pages = this.doc.getPages();
    pages.forEach((pg, i) => {
      const s = `${this.title}${this.docket ? `, Docket No. ${this.docket}` : ""}   Page ${i + 1} of ${pages.length}`;
      const w = this.f.serif.widthOfTextAtSize(s, 9.5);
      pg.drawText(s, {
        x: (W - w) / 2,
        y: 36,
        size: 9.5,
        font: this.f.serif,
        color: rgb(0.3, 0.3, 0.3),
      });
    });
    if (this.preparer) {
      const s = printable(`Prepared by ${this.preparer} with a free online form tool.`);
      const w = this.f.serif.widthOfTextAtSize(s, 8.5);
      for (const pg of pages)
        pg.drawText(s, {
          x: (W - w) / 2,
          y: 24,
          size: 8.5,
          font: this.f.serif,
          color: rgb(0.3, 0.3, 0.3),
        });
    }
    return this.doc.save();
  }
}

export async function joinPdfs(
  parts: Uint8Array[],
  title = "Papers to change a Tennessee child support order",
): Promise<Uint8Array> {
  const out = await PDFDocument.create();
  out.setTitle(title);
  for (const bytes of parts) {
    const src = await PDFDocument.load(bytes);
    (await out.copyPages(src, src.getPageIndices())).forEach((pg) => out.addPage(pg));
  }
  return out.save();
}
