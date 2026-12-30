import { PDFDocument, PDFName, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import { Paper, joinPdfs, printable, W, type Run } from "./pdf-kit";
import { countyAnswers, countyForm, type Answers, type CountyForm } from "./county-petition";
import type { Papers } from "./packet";

/** Where a blank sits: page, left, right, height of its line, in points from the bottom left. */
type Blank = readonly [page: number, x0: number, x1: number, y: number];
interface Layout {
  file: () => Promise<{ default: string }>;
  /** Pages of the clerk's file that are filed. */
  pages: number[];
  /** Each answer and its blank. Two blanks are two lines of one answer. */
  text: [key: string, label: string, ...blanks: Blank[]][];
  tick: [key: string, page: number, x: number, y: number][];
  children?: { label: string; rows: [Blank, Blank][] };
  /** Pages where our own line at the foot would cover the clerk's page number. */
  noteY?: Record<number, number>;
  others?: { label: string; rows: [Blank, Blank][] };
}

const rows = (page: number, name: [number, number], dob: [number, number], ys: number[]) =>
  ys.map((y): [Blank, Blank] => [
    [page, ...name, y],
    [page, ...dob, y],
  ]);

/** Measured from each clerk's file. A new edition of a file needs new numbers. */
const LAYOUTS: Record<CountyForm, Layout> = {
  // circuitclerk.nashville.gov, petition revised 09/01/22, file dated August 17, 2026.
  davidson: {
    file: () => import("./forms/davidson-petition.pdf?inline"),
    pages: [1, 2, 3, 4],
    text: [
      ["petitioner", "Petitioner", [1, 72, 288, 692.2]],
      ["respondent", "Respondent", [1, 72, 288, 623.2]],
      ["docket", "Case No.", [1, 410, 540, 650.2]],
      ["petitioner", "Petitioner's name", [1, 107, 540, 534]],
      ["myAddress", "Petitioner's address", [1, 119, 540, 480.8], [1, 117, 540, 453.8]],
      ["myPhone", "Petitioner's telephone", [1, 134, 540, 427.5]],
      ["myEmployer", "Petitioner's employer", [1, 126, 540, 400.5]],
      ["myEmployerAddress", "Petitioner's employer's address", [1, 173, 540, 374.2]],
      ["respondent", "Respondent's name", [1, 107, 540, 277.5]],
      ["theirAddress", "Respondent's address", [1, 119, 540, 223.5], [1, 117, 540, 197.2]],
      ["theirEmployer", "Respondent's employer", [1, 126, 540, 144]],
      ["theirEmployerAddress", "Respondent's employer's address", [1, 173, 540, 117]],
      ["petitioner", "Petitioner", [2, 72, 288, 684.8]],
      ["respondent", "Respondent", [2, 72, 288, 615.8]],
      ["docket", "Case No.", [2, 410, 540, 643.5]],
      ["petitioner", "Petitioner", [2, 148, 432, 528.8]],
      ["myCounty", "Paragraph 1, county", [2, 244, 382, 487.5]],
      ["myAddress", "Paragraph 1, address", [2, 148, 382, 466.5], [2, 108, 382, 446.2]],
      ["theirCounty", "Paragraph 2, county", [2, 260, 382, 425.2]],
      ["theirAddress", "Paragraph 2, address", [2, 148, 382, 404.2], [2, 108, 382, 384]],
      ["theirEmployer", "Paragraph 3, employer", [2, 258, 382, 363], [2, 108, 382, 342.8]],
      ["residesWith", "Paragraph 5", [2, 108, 540, 199.5]],
      ["relationship", "Paragraph 6", [2, 108, 540, 137.2]],
      ["orderCourt", "Paragraph 7(b), court", [3, 251, 351, 624]],
      ["orderDate", "Paragraph 7(b), date", [3, 440, 540, 624]],
      ["otherSeeks", "Paragraph 8(b)", [3, 204, 540, 437.2], [3, 171, 540, 417]],
      ["otherAsks", "Request 2(c)", [3, 204, 540, 258], [3, 171, 540, 237.8]],
      ["petitioner", "Petitioner", [4, 72, 324, 665.2]],
    ],
    tick: [
      ["courtOrder", 3, 135, 624],
      ["davidsonModify", 3, 135, 561.8],
      ["increase", 3, 193, 540.8],
      ["decrease", 3, 193, 499.5],
      ["other", 3, 135, 437.2],
      ["askIncrease", 3, 135, 299.2],
      ["askDecrease", 3, 135, 279],
      ["askOther", 3, 135, 258],
    ],
    children: {
      label: "Paragraph 4, children",
      rows: rows(2, [108, 440], [450, 540], [282, 261, 240.8]),
    },
  },
  // rutherfordcountytn.gov/circuit-forms, "Primarily used by Payor," file dated February 26, 2024.
  "rutherford-pays": {
    file: () => import("./forms/rutherford-pays-petition.pdf?inline"),
    pages: [0, 1, 2],
    text: [
      ["court", "Court", [0, 149, 236, 713.3]],
      ["petitioner", "Petitioner", [0, 54, 264, 645.8]],
      ["myAddress", "Petitioner's address", [0, 137, 260, 618.2], [0, 137, 260, 597.8]],
      ["docket", "Docket number", [0, 419, 542, 583.7]],
      ["respondent", "Respondent", [0, 54, 264, 556.1]],
      ["theirAddress", "Respondent's address", [0, 137, 260, 528.5], [0, 137, 260, 508.1]],
      ["petitioner", "Petitioner", [0, 140, 295, 398]],
      ["myCounty", "Paragraph 1, county", [0, 246, 398, 342.8]],
      ["myAddress", "Paragraph 1, address", [0, 54, 206, 315.2]],
      ["myEmployer", "Paragraph 2, employer", [0, 259, 411, 287.6]],
      ["myEmployerAddress", "Paragraph 2, address", [0, 62, 214, 260]],
      ["theirCounty", "Paragraph 4, county", [0, 258, 414, 204.4]],
      ["theirAddress", "Paragraph 4, address", [0, 141, 293, 176.8]],
      ["theirEmployer", "Paragraph 5, employer", [0, 269, 421, 148.7]],
      ["theirEmployerAddress", "Paragraph 5, address", [0, 62, 214, 121]],
      ["residesAt", "Paragraph 8", [1, 281, 404, 632.7]],
      ["relationship", "Paragraph 9", [1, 359, 483, 605]],
      ["orderCourt", "Paragraph 10(b), court", [1, 192, 315, 466.6]],
      ["orderDate", "Paragraph 10(b), date", [1, 54, 177, 439]],
      ["increaseWhy", "Paragraph 11(a)", [1, 54, 545, 307.4]],
      ["decreaseWhy", "Paragraph 11(b)", [1, 54, 545, 266]],
      ["otherWhy", "Paragraph 11(d)", [1, 54, 545, 182.8]],
      ["otherAsks", "Request 2(c)", [2, 199, 428, 466.7]],
      ["petitioner", "Petitioner", [2, 54, 348, 287.3]],
    ],
    tick: [
      ["modify", 0, 205, 467.4],
      ["courtOrder", 1, 97, 467],
      ["increase", 1, 97, 328.5],
      ["decrease", 1, 97, 287.1],
      ["other", 1, 97, 204.2],
      ["othersYes", 1, 118.5, 135.3],
      ["othersNo", 1, 150, 135.3],
      ["supportsYes", 2, 115.5, 688.3],
      ["supportsNo", 2, 147, 688.3],
      ["sinceYes", 2, 332, 660.7],
      ["sinceNo", 2, 366.5, 660.7],
      ["askIncrease", 2, 97, 522.2],
      ["askDecrease", 2, 97, 494.6],
      ["askOther", 2, 97, 467.1],
    ],
    children: {
      label: "Paragraph 7, children",
      rows: rows(1, [127, 250], [320, 442], [715.4, 687.9, 660.3]),
    },
    others: {
      label: "Paragraph 12, other children",
      rows: rows(1, [127, 250], [320, 442], [106.7, 79.2, 51.6]),
    },
  },
  // The same page, "Used Primarily by Payee," file dated February 26, 2024.
  "rutherford-paid": {
    file: () => import("./forms/rutherford-paid-petition.pdf?inline"),
    pages: [0, 1, 2],
    text: [
      ["court", "Court", [0, 121, 246, 714.8]],
      ["petitioner", "Petitioner", [0, 36, 246, 645.3]],
      ["myAddress", "Petitioner's address", [0, 119, 242, 617.7], [0, 119, 242, 597.2]],
      ["docket", "Docket number", [0, 401, 524, 583.2]],
      ["respondent", "Respondent", [0, 36, 246, 555.6]],
      ["theirAddress", "Respondent's address", [0, 119, 242, 528], [0, 119, 242, 507.3]],
      ["petitioner", "Petitioner", [0, 122, 359, 376.6]],
      ["myCounty", "Paragraph 1, county", [0, 218, 315, 320.9]],
      ["myAddress", "Paragraph 1, address", [0, 45, 279, 293.3]],
      ["myEmployer", "Paragraph 2, employer", [0, 241, 337, 265.3]],
      ["myEmployerAddress", "Paragraph 2, address", [0, 36, 270, 237.7]],
      ["theirCounty", "Paragraph 4, county", [0, 240, 340, 182.5]],
      ["theirAddress", "Paragraph 4, address", [0, 75, 309, 154.4]],
      ["theirEmployer", "Paragraph 5, employer", [0, 254, 350, 126.9]],
      ["theirEmployerAddress", "Paragraph 5, address", [0, 36, 270, 99.3]],
      ["residesAt", "Paragraph 8", [1, 263, 501, 660.3]],
      ["relationship", "Paragraph 9", [1, 342, 537, 632.6]],
      ["orderCourt", "Paragraph 10(b), court", [1, 174, 327, 494.2]],
      ["orderDate", "Paragraph 10(b), date", [1, 370, 568, 494.2]],
      ["otherWhy", "Paragraph 11(c)", [1, 264, 502, 328.1]],
      ["increaseWhy", "Paragraph 11(d)", [1, 289, 527, 300.2]],
      ["decreaseWhy", "Paragraph 11(e)", [1, 274, 508, 272.9]],
      ["petitioner", "Petitioner", [2, 72, 366, 221.9]],
    ],
    tick: [
      ["modify", 0, 187, 425.6],
      ["courtOrder", 1, 79, 494.6],
      ["other", 1, 79, 328.5],
      ["increase", 1, 79, 300.9],
      ["decrease", 1, 79, 273.2],
      ["othersYes", 1, 100.5, 162.8],
      ["othersNo", 1, 132, 162.8],
      ["supportsYes", 2, 97.5, 743.5],
      ["supportsNo", 2, 129, 743.5],
      ["beforeYes", 2, 315, 715.9],
      ["beforeNo", 2, 349, 715.9],
      ["sinceYes", 2, 324, 688.2],
      ["sinceNo", 2, 358.5, 688.2],
      ["askIncrease", 2, 79, 402.1],
      ["askDecrease", 2, 79, 374.4],
    ],
    children: {
      label: "Paragraph 7, children",
      rows: rows(1, [106, 301], [355, 550], [743.1, 715.5, 687.9]),
    },
    others: {
      label: "Paragraph 12, other children",
      rows: rows(1, [106, 301], [355, 550], [134.3, 106.7, 79.1]),
    },
  },
  // shelbycountytn.gov/342 (Circuit Court Forms & Documents), file dated February 26, 2015.
  "shelby-circuit": {
    file: () => import("./forms/shelby-circuit-petition.pdf?inline"),
    pages: [0, 1, 2, 3, 4, 5, 6, 7, 8],
    noteY: { 6: 32 },
    text: [
      ["petitioner", "Petitioner", [0, 39, 249, 719.4]],
      ["respondent", "Respondent", [0, 39, 249, 671.7]],
      ["docket", "Docket number", [0, 420, 573, 696.9]],
      ["petitioner", "Petitioner", [0, 85, 293, 602]],
      ["myCounty", "Paragraph 1, county", [0, 156, 286, 575.5]],
      ["myAddress", "Paragraph 1, address", [0, 39, 572, 551.6]],
      ["theirCounty", "Paragraph 2, county", [0, 164, 500, 527.8]],
      ["theirAddress", "Paragraph 2, address", [0, 39, 572, 503.9]],
      ["childrenAt", "Paragraph 4", [0, 44, 559, 362], [0, 44, 559, 349.9]],
      ["relationship", "Paragraph 5", [0, 259, 470, 323.6]],
      ["payeeOrderCourt", "Paragraph 6(b), court", [0, 154, 284, 227.9]],
      ["payeeOrderDate", "Paragraph 6(b), date", [0, 360, 460, 227.9]],
      ["payerBecause", "Paragraph 6(c)", [0, 153, 571, 190.6]],
      ["seeksOther", "Paragraph 7(e)", [1, 153, 572, 715.6]],
      ["aChange", "Request 2(d)", [1, 98, 213, 364]],
      ["petitioner", "Petitioner", [1, 40, 251, 280.6]],
      ["petitioner", "Petitioner", [2, 39, 249, 721.6]],
      ["respondent", "Respondent", [2, 39, 249, 671.7]],
      ["docket", "Docket number", [2, 420, 573, 697.6]],
      ["petitioner", "Petitioner", [2, 81, 292, 609.9]],
      ["petitioner", "Affidavit 1", [2, 147, 572, 586.5]],
      ["myAddress", "Affidavit 2", [2, 142, 572, 563.1]],
      ["stillSpouse", "Affidavit 4", [2, 231, 571, 490.2]],
      ["divorcedWhen", "Affidavit 4, divorce", [2, 231, 572, 465]],
      [
        "childrenAges",
        "Affidavit 6",
        [2, 44, 564, 397.9],
        [2, 44, 564, 385.9],
        [2, 44, 564, 373.8],
        [2, 44, 564, 361.8],
      ],
      ["livingWithMe", "Affidavit 7", [2, 186, 571, 335.1]],
      ["orderNow", "Affidavit 10", [2, 293, 571, 263.1]],
      ["orderNowDetail", "Affidavit 10, order", [2, 288, 572, 238.9]],
      ["employed", "Affidavit 11", [2, 137, 572, 214.5]],
      ["earnings", "Affidavit 11, earnings", [2, 200, 573, 191.2]],
      ["theirAddress", "Affidavit, where the respondent lives", [3, 176, 572, 271.5]],
      ["theirEmployer", "Affidavit, the respondent's employer", [4, 39, 571, 720.9]],
      ["othersAnswer", "Affidavit, the respondent's other children", [4, 39, 572, 576.7]],
      ["supportsAnswer", "Affidavit, the respondent's other orders", [4, 340, 571, 551.5]],
      ["beforeAnswer", "Affidavit, the respondent married before", [4, 209, 572, 528.1]],
      ["sinceAnswer", "Affidavit, the respondent married since", [4, 221, 574, 454.8]],
      ["petitioner", "Petitioner", [4, 39, 250, 200.1]],
      ["petitioner", "Petitioner", [5, 39, 249, 721.2]],
      ["respondent", "Respondent", [5, 39, 249, 671.4]],
      ["docket", "Docket number", [5, 420, 573, 697.2]],
      ["respondent", "Notice, respondent", [5, 134, 571, 610.4]],
      ["respondent", "Notice, respondent", [5, 164, 394, 585.1]],
      ["court", "Notice, court", [5, 181, 429, 562.7]],
      ["county", "Notice, county", [5, 39, 213, 538.5]],
      ["court", "Notice, court of the order", [5, 291, 366, 418.4]],
      ["orderDay", "Notice, day of the order", [5, 429, 471, 418.4]],
      ["orderMonth", "Notice, month of the order", [5, 74, 178, 392.6]],
      ["orderYear", "Notice, year of the order", [5, 200, 245, 392.6]],
      ["petitioner", "Petitioner", [6, 39, 249, 721.2]],
      ["respondent", "Respondent", [6, 39, 249, 670.5]],
      ["docket", "Docket number", [6, 420, 573, 695.6]],
      ["docket", "Docket number", [8, 231, 383, 718]],
      ["petitioner", "Petitioner", [8, 101, 572, 682]],
      ["myAddress", "Information sheet, address", [8, 85, 572, 635.9]],
      ["myPhone", "Information sheet, telephone", [8, 101, 271, 586.6]],
      ["myEmployer", "Information sheet, employer", [8, 88, 572, 563.2]],
      ["myEmployerAddress", "Information sheet, employer address", [8, 130, 572, 539]],
      ["respondent", "Respondent", [8, 110, 572, 440.3]],
      ["theirAddress", "Information sheet, respondent's address", [8, 87, 573, 395.8]],
      ["theirEmployer", "Information sheet, respondent's employer", [8, 91, 570, 322.8]],
      [
        "theirEmployerAddress",
        "Information sheet, respondent's employer address",
        [8, 131, 573, 298.6],
      ],
    ],
    tick: [
      ["modify", 0, 95.7, 624.6],
      ["payeeOrder", 0, 59.2, 226.4],
      ["payerOrder", 0, 59.2, 193.4],
      ["modify", 0, 59, 94.8],
      ["up", 0, 101, 70.2],
      ["down", 0, 101, 46.9],
      ["other", 1, 59, 716.3],
      ["othersYes", 1, 422.7, 692.7],
      ["othersNo", 1, 491.8, 692.7],
      ["supportsYes", 1, 353.6, 595.2],
      ["supportsNo", 1, 422.7, 595.2],
      ["beforeYes", 1, 243.3, 573.7],
      ["beforeNo", 1, 312.5, 573.7],
      ["sinceYes", 1, 243.3, 547.6],
      ["sinceNo", 1, 312.5, 547.6],
      ["askIncrease", 1, 62, 389.7],
      ["notUp", 1, 62, 365.4],
      ["modify", 5, 60.1, 419.9],
      ["modify", 5, 61, 238.4],
    ],
    children: {
      label: "Paragraph 3, children",
      rows: rows(0, [67, 278], [407, 508], [454.9, 431.1, 407.9]),
    },
    others: {
      label: "Paragraph 8, other children",
      rows: rows(1, [105, 316], [445, 546], [665.9, 642, 618.8]),
    },
  },
  // shelbycountytn.gov/329 (Chancery Court Forms), printed 7/2019, file changed September 2, 2026.
  "shelby-chancery": {
    file: () => import("./forms/shelby-chancery-petition.pdf?inline"),
    pages: [0, 1, 2, 3],
    text: [
      ["plaintiff", "Plaintiff", [0, 174, 366, 701.3]],
      ["defendant", "Defendant", [0, 182, 368, 647.1]],
      ["docket", "Docket number", [0, 418, 517, 675.7]],
      ["petitioner", "Petitioner", [0, 220, 399, 552.7]],
      [
        "changeOrder",
        "Paragraph 1, the change asked for",
        [0, 90, 521, 453.6],
        [0, 90, 521, 436.8],
        [0, 90, 521, 420],
        [0, 90, 521, 403.3],
      ],
      ["myAddress", "Petitioner's address", [1, 136, 516, 546]],
      ["myPhone", "Petitioner's telephone", [1, 190, 516, 525.4]],
      ["plaintiff", "Plaintiff", [3, 174, 378, 702.6]],
      ["defendant", "Defendant", [3, 185, 377, 647.4]],
      ["docket", "Docket number", [3, 421, 517, 675]],
    ],
    tick: [["modify", 0, 131.5, 482.8]],
  },
  // Juvenile Court form JC-43, printed 09/01/2022. Its first blank has no lines.
  "shelby-juvenile": {
    file: () => import("./forms/shelby-juvenile-petition.pdf?inline"),
    pages: [0],
    text: [
      ["petitioner", "Petitioner", [0, 36, 288, 716.9]],
      ["respondent", "Defendant", [0, 36, 288, 637.7]],
      ["docket", "Docket number", [0, 405, 575, 674.4]],
      ["petitioner", "Petitioner", [0, 114, 376, 557.3]],
      [
        "represents",
        "What the petition tells the Court",
        [0, 36, 576, 535],
        [0, 36, 576, 522],
        [0, 36, 576, 509],
        [0, 36, 576, 496],
      ],
      [
        "prays",
        "Request 2",
        [0, 72, 576, 424],
        [0, 72, 576, 411],
        [0, 72, 576, 398],
        [0, 72, 576, 385],
        [0, 72, 576, 372],
      ],
    ],
    tick: [],
  },
};

const INK = rgb(0, 0, 0);
const SEE = "See attached page";

/** Words onto one or two lines, smaller if they must be, or null when they will not fit. */
export function fit(
  font: PDFFont,
  words: string,
  widths: number[],
): { size: number; lines: string[] } | null {
  for (let size = 11; size >= 8; size -= 0.5) {
    const lines: string[] = [];
    let rest = words.split(" ").filter(Boolean);
    for (const width of widths) {
      let n = rest.length;
      while (n > 0 && font.widthOfTextAtSize(rest.slice(0, n).join(" "), size) > width - 4) n--;
      if (!n) break;
      lines.push(rest.slice(0, n).join(" "));
      rest = rest.slice(n);
      if (!rest.length) return { size, lines };
    }
  }
  return null;
}

export async function countyPetition(p: Papers): Promise<Uint8Array> {
  const form = countyForm(p);
  if (!form) throw new Error("No clerk's petition for this county and court");
  const layout = LAYOUTS[form];
  const a: Answers = countyAnswers(p);
  const url = (await layout.file()).default;
  const src = await PDFDocument.load(
    Uint8Array.from(atob(url.slice(url.indexOf(",") + 1)), (c) => c.charCodeAt(0)),
  );
  const doc = await PDFDocument.create();
  doc.setTitle("Petition to modify child support");
  const copied = await doc.copyPages(src, layout.pages);
  copied.forEach((pg) => {
    // The form's own type-in boxes would sit on top of the answers.
    pg.node.delete(PDFName.of("Annots"));
    doc.addPage(pg);
  });
  const at = (n: number): PDFPage => copied[layout.pages.indexOf(n)];
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const extra: { label: string; text: string[] }[] = [];

  const put = (label: string, raw: string, blanks: Blank[]) => {
    const words = printable(raw).trim();
    if (!words) return;
    let set = fit(
      font,
      words,
      blanks.map(([, x0, x1]) => x1 - x0),
    );
    if (!set) {
      extra.push({ label, text: [words] });
      set = { size: 9, lines: [SEE] };
    }
    set.lines.forEach((t, i) => {
      const [page, x0, , y] = blanks[i];
      at(page).drawText(t, { x: x0 + 2, y: y + 2.5, size: set.size, font, color: INK });
    });
  };
  for (const [key, label, ...blanks] of layout.text) put(label, a.text[key] ?? "", blanks);

  for (const [key, page, x, y] of layout.tick) {
    if (!a.tick[key]) continue;
    const pg = at(page);
    for (const s of [1, -1])
      pg.drawLine({
        start: { x: x - 3.5, y: y + 6 - 3.5 * s },
        end: { x: x + 3.5, y: y + 6 + 3.5 * s },
        thickness: 1.4,
        color: INK,
      });
  }

  const list = (people: Answers["children"], spot: NonNullable<Layout["others"]>) => {
    const over = people.length > spot.rows.length;
    const shown = over ? people.slice(0, spot.rows.length - 1) : people;
    shown.forEach((c, i) => {
      put(`${spot.label}, name`, c.name, [spot.rows[i][0]]);
      put(`${spot.label}, birth date`, c.dob, [spot.rows[i][1]]);
    });
    if (!over) return;
    put(spot.label, SEE, [spot.rows[spot.rows.length - 1][0]]);
    extra.push({
      label: spot.label,
      text: people.slice(shown.length).map((c) => `${c.name}, born ${c.dob}`),
    });
  };
  if (layout.children) list(a.children, layout.children);
  if (layout.others) list(a.others, layout.others);

  if (form === "davidson") {
    // Paragraph 7 prints "Petitioner/Respondent." Circle the one who pays.
    const iPay = p.me === p.payer;
    at(2).drawEllipse({
      x: iPay ? DAVIDSON_7.petitioner : DAVIDSON_7.respondent,
      y: DAVIDSON_7.y,
      xScale: iPay ? 27 : 33,
      yScale: 8,
      borderWidth: 1,
      borderColor: INK,
    });
    extra.push({ label: "Paragraph 8, what changed", text: [a.text.reason] });
  }
  if (form === "shelby-circuit")
    extra.push({ label: "Paragraph 7, what changed", text: [a.text.reason] });

  const by = printable(`Prepared by ${p.myName} with a free online form tool.`);
  const size = 8.5;
  copied.forEach((pg, i) =>
    pg.drawText(by, {
      x: (W - font.widthOfTextAtSize(by, size)) / 2,
      y: layout.noteY?.[layout.pages[i]] ?? 16,
      size,
      font,
      color: rgb(0.3, 0.3, 0.3),
    }),
  );
  const filled = await doc.save();
  return extra.length ? joinPdfs([filled, await attachment(p, extra)]) : filled;
}

const DAVIDSON_7 = { petitioner: 134, respondent: 197, y: 101 };

/** What did not fit on the clerk's page. */
async function attachment(p: Papers, extra: { label: string; text: string[] }[]) {
  const d = await Paper.start("Attached to Petition to Modify Child Support");
  d.preparer = p.myName;
  d.caption({
    court: p.court,
    county: p.county,
    petitioner: p.myName,
    respondent: p.theirName,
    docket: p.docket,
  });
  d.center("ATTACHED TO PETITION TO MODIFY CHILD SUPPORT", 12);
  d.gap(8);
  for (const e of extra) {
    const head: Run[] = [{ t: e.label, b: true }];
    d.room(50);
    d.p(head, { after: 2 });
    for (const t of e.text) d.p(t, { indent: 18, after: 2 });
    d.gap(8);
  }
  return d.finish();
}
