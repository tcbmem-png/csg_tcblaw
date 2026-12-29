import { describe, expect, it } from "vitest";
import { inflateSync } from "node:zlib";
import { PDFDocument, PDFName, PDFRawStream, PDFArray } from "pdf-lib";
import { calculate, defaultInputs } from "@/lib/calc/calc";
import { defaultCaption } from "@/lib/calc/share";
import { calculatorWorksheet, DOCS, wholePacket } from "../documents";
import { sendToPapers, takePapers } from "../handoff";
import { missing, results, type Papers } from "../packet";
import { samplePapers } from "../sample";
import { significantVariance, toMonthly } from "../variance";

/** Every word drawn, page by page. pdf-lib writes text as hex strings. */
async function pages(bytes: Uint8Array): Promise<string[]> {
  const doc = await PDFDocument.load(bytes);
  return doc.getPages().map((pg) => {
    const c = pg.node.get(PDFName.of("Contents"));
    const refs = c instanceof PDFArray ? c.asArray() : [c!];
    const raw = refs
      .map((r) => doc.context.lookup(r) as PDFRawStream)
      .map((s) => {
        const b = Buffer.from(s.getContents());
        try {
          return inflateSync(b).toString("latin1");
        } catch {
          return b.toString("latin1");
        }
      })
      .join("\n");
    return [...raw.matchAll(/<([0-9A-Fa-f]+)> Tj/g)]
      .map((m) => Buffer.from(m[1], "hex").toString("latin1"))
      .join("")
      .replace(/\s+/g, " ");
  });
}
const text = async (b: Uint8Array) => (await pages(b)).join(" ");
const doc = (k: string, p: Papers) => DOCS.find((d) => d.key === k)!.build(p);

describe("the 15 percent test, Rule 1240-02-04-.05", () => {
  it("is met at exactly 15 percent and not a cent under", () => {
    expect(significantVariance(1000, 1150, false).met).toBe(true);
    expect(significantVariance(1000, 1149.99, false).met).toBe(false);
    expect(significantVariance(1000, 850, false).met).toBe(true);
  });
  it("adds the amounts when the other parent would now pay", () => {
    expect(significantVariance(300, 200, true).actual).toBe(500);
  });
  it("turns weekly pay into a monthly amount", () => {
    expect(toMonthly(100, "weekly")).toBeCloseTo((100 * 52) / 12, 2);
    expect(toMonthly(100, "biweekly")).toBeCloseTo((100 * 26) / 12, 2);
  });
});

describe("when the petition can be filled in", () => {
  const p = samplePapers();
  const now = results(p).lines.pcso;
  it("needs the 15 percent, unless a health care need is the reason", () => {
    expect(results(p).canFill).toBe(true);
    const near = { ...p, orderAmount: Math.round(now * 0.95) };
    expect(results(near).canFill).toBe(false);
    expect(results({ ...near, reasons: ["health_need"] }).canFill).toBe(true);
  });
  it("stops for an order from before January 18, 2005", () => {
    expect(results({ ...p, orderDate: "2005-01-17" }).canFill).toBe(false);
    expect(results({ ...p, orderDate: "2005-01-18" }).canFill).toBe(true);
  });
  it("compares the worksheet amount, not a deviated order", () => {
    expect(results({ ...p, deviated: true, worksheetAmount: now }).variance.met).toBe(false);
  });
  it("names what is still blank", () => {
    expect(missing(p)).toEqual([]);
    expect(missing({ ...p, docket: " " }).map((g) => g.what)).toEqual(["Docket number"]);
  });
});

describe("the papers", () => {
  const p = samplePapers();
  it("petition swears to the variance only when it is met", async () => {
    const yes = await text(await doc("petition", p));
    expect(yes).toContain("significant variance");
    expect(yes).toContain("$640 monthly");
    expect(yes).not.toContain(". which");
    const pcso = Math.round(results(p).lines.pcso);
    const no = await text(
      await doc("petition", { ...p, orderAmount: pcso, reasons: ["health_need"] }),
    );
    expect(no).not.toContain("significant variance");
    expect(no).toContain("36-5-101(g)(2)");
  });
  it("petition names the real payer when the payer files", async () => {
    const t = await text(
      await doc("petition", { ...p, me: "b", myName: "Chris Example", theirName: "Dana Example" }),
    );
    expect(t).toContain("whereby the Petitioner was ordered to pay");
  });
  it("leaves a private address off every page", async () => {
    const all = await text(await wholePacket({ ...p, withholdAddress: true }));
    expect(all).not.toContain("Sample Street");
    expect(all).not.toContain("555-0100");
  });
  it("leaves the Social Security line blank", async () => {
    const t = await text(await doc("sealed", p));
    expect(t).toContain("Social Security number (write by hand)");
    expect(t).not.toMatch(/\d{3}-\d{2}-\d{4}/);
  });
  it("affidavit gives the days with the other parent", async () => {
    expect(await text(await doc("affidavit", p))).toContain(
      "The child(ren) spend 100 days per year with the respondent",
    );
  });
  it("worksheet carries the calculator's own Line 12", async () => {
    const o = calculate(p.calc);
    const t = await text(await doc("worksheet", p));
    expect(t).toContain(o.allInMonthly.toLocaleString("en-US", { minimumFractionDigits: 2 }));
    expect((await pages(await doc("worksheet", p))).length).toBe(2);
  });
  it("survives five children, long names, accents and a blank case", async () => {
    const long = "María-José Alejandra Fernández de la Cruz-Montgomery Example III";
    const five: Papers = {
      ...p,
      calc: { ...p.calc, numChildren: 5 },
      myName: long,
      theirName: `${long} Łukasz 李`,
      exRel: true,
      ivd: "TN-0000000",
      detail: "word ".repeat(119),
      children: Array.from({ length: 5 }, () => ({ name: long, dob: "2016-05-02" })),
    };
    const t = await pages(await wholePacket(five));
    expect(t.length).toBeLessThan(16);
    expect(t.every((x) => /Page \d+ of \d+/.test(x))).toBe(true);
  });
});

describe("the calculator's own worksheet button", () => {
  it("prints with no case behind it", async () => {
    const t = await text(await calculatorWorksheet(defaultInputs(), defaultCaption()));
    expect(t).toContain("Presumptive Child Support Order (PCSO)");
    expect(t).not.toContain("Circuit Court");
    expect(t).not.toContain("Petitioner");
  });
});

describe("handoff", () => {
  it("copies the case caption over, in memory", () => {
    const c = defaultCaption();
    sendToPapers(samplePapers().calc, {
      ...c,
      docketNumber: "X-1",
      parentARole: "father",
      children: [{ name: "Avery Example", dob: "5/02/2016", daysWithA: 0, daysWithB: 0 }],
    });
    expect(takePapers()?.docket).toBe("X-1");
    expect(takePapers()?.parentOne).toBe("b");
    expect(takePapers()?.children).toEqual([
      { name: "Avery Example", dob: "2016-05-02" },
      { name: "", dob: "" },
    ]);
  });
});
