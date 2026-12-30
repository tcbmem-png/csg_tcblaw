import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { defaultCaption } from "@/lib/calc/share";
import { DOCS } from "../documents";
import type { Papers } from "../packet";
import { samplePapers, shelbySample } from "../sample";
import { typedCourtUsesStateForm, usesStateForm } from "../counties";
import { missingSteps } from "../state-form";
import { worksheetLines } from "../worksheet-lines";
import { calculatorWorksheet } from "../worksheet-pdf";
import { pages } from "./pdf-text";

const build = (p: Papers) => DOCS.find((d) => d.key === "worksheet")!.build(p);
const save = (n: string, b: Uint8Array) =>
  process.env.SAVE_PDF && fs.writeFileSync(`${process.env.SAVE_PDF}/${n}.pdf`, b);

describe("the state's own PDF worksheet", () => {
  const p = shelbySample();
  it("is used in Shelby and in Davidson's Circuit Court only", () => {
    expect(usesStateForm("Juvenile", "Shelby")).toBe(true);
    expect(usesStateForm("Circuit", "Davidson")).toBe(true);
    expect(usesStateForm("Chancery", "Davidson")).toBe(false);
    expect(usesStateForm("Circuit", "Rutherford")).toBe(false);
    expect(typedCourtUsesStateForm("Chancery Court for Shelby County, TN")).toBe(true);
    expect(typedCourtUsesStateForm("Circuit Court, Davidson County")).toBe(true);
    expect(typedCourtUsesStateForm("Chancery Court for Davidson County, TN")).toBe(false);
  });
  it("comes first, with the current lines behind it and the same final number", async () => {
    const b = await build(p);
    save("shelby", b);
    const t = await pages(b);
    const w = worksheetLines(p.calc);
    const final = w.final.toLocaleString("en-US", { minimumFractionDigits: 2 });
    expect(t.length).toBe(4);
    expect(t[1]).toContain(final);
    expect(t[3]).toContain(final);
    expect(t[1]).toContain("Line 6a, 92 days or more: takes off $");
    expect(t[2]).toContain("Supporting Worksheet, Current Lines");
  });
  it("does not promise steps when there are none", async () => {
    const calc = { ...p.calc, parentADays: 285, parentBDays: 80 };
    expect(missingSteps(worksheetLines(calc))).toEqual([]);
    const t = await pages(await build({ ...p, calc }));
    expect(t[1]).toContain("The attached worksheet has that rule's lines.");
    expect(t[1]).not.toContain("Steps with no line");
  });
  it("leaves Rutherford with the current lines alone", async () => {
    expect((await pages(await build({ ...samplePapers(), county: "Rutherford" }))).length).toBe(2);
  });
  it("shows the self-support reserve and the added days", async () => {
    const calc = {
      ...p.calc,
      parentAGrossMonthly: 2500,
      parentBGrossMonthly: 1300,
      parentADays: 325,
      parentBDays: 40,
      healthPremiumMonthly: 0,
      childcareMonthly: 0,
    };
    const w = worksheetLines(calc);
    const s = missingSteps(w).join(" ");
    expect(w.l4b[1]).not.toBeNull();
    expect(s).toContain("Line 4b, with the self-support reserve: Column B $");
    expect(s).toContain("the lower, so Line 7 uses it");
    expect(s).toContain("Line 5a, 68 days or fewer: adds $");
    expect(s).toContain("no 7.5% test");
    save("reserve", await build({ ...p, calc, orderAmount: 100 }));
  });
  it("shows the $100 minimum and a parent with means-tested income only", async () => {
    const tiny = {
      ...p.calc,
      parentAGrossMonthly: 9000,
      parentBGrossMonthly: 300,
      parentADays: 285,
      parentBDays: 80,
      healthPremiumMonthly: 0,
      childcareMonthly: 0,
    };
    const w = worksheetLines(tiny);
    expect(w.l15).toBe(true);
    expect(missingSteps(w).join(" ")).toContain("Line 15 is the $100 minimum order");
    save("minimum", await build({ ...p, calc: tiny }));
    const zero = { ...p.calc, parentBMeansTestedOnly: true };
    expect(missingSteps(worksheetLines(zero)).join(" ")).toContain(
      "Line 3a: Column B has means-tested income only, so support is $0.",
    );
    save("means", await build({ ...p, calc: zero }));
  });
  it("fits long names, big numbers, five children and long reasons", async () => {
    const name = "María-José Alejandra Fernández de la Cruz-Montgomery Example III";
    const b = await build({
      ...p,
      myName: name,
      theirName: name,
      deviated: true,
      worksheetAmount: 500,
      payer: "a",
      children: Array.from({ length: 5 }, () => ({ name, dob: "2016-05-02" })),
      calc: {
        ...p.calc,
        numChildren: 5,
        parentAGrossMonthly: 125000,
        parentBGrossMonthly: 98000,
        includePrivateSchool: true,
        privateSchoolAnnual: 24000,
        privateSchoolReason: "word ".repeat(120),
      },
    });
    save("long", b);
    const t = await pages(b);
    expect(t[1]).toContain("See the attached supporting worksheet.");
    expect(t[1]).toContain("More is on the attached supporting worksheet.");
    expect(t.slice(2).join(" ")).toContain("word word");
  });
  it("comes with the calculator's download when the court typed is Shelby's", async () => {
    const c = { ...defaultCaption(), court: "Circuit Court for Shelby County, TN" };
    expect((await pages(await calculatorWorksheet(p.calc, c))).length).toBe(4);
  });
});
