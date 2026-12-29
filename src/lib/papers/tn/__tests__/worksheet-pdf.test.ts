import { describe, expect, it } from "vitest";
import { calculate, defaultInputs } from "@/lib/calc/calc";
import { defaultCaption } from "@/lib/calc/share";
import { worksheetLines } from "../worksheet-lines";
import { calculatorWorksheet } from "../worksheet-pdf";
import { pages, text } from "./pdf-text";

describe("the calculator's own worksheet button", () => {
  it("prints with no case behind it", async () => {
    const t = await text(await calculatorWorksheet(defaultInputs(), defaultCaption()));
    expect(t).toContain("Presumptive Child Support Order (PCSO)");
    expect(t).not.toContain("Circuit Court");
    expect(t).not.toContain("Petitioner");
  });
  it("carries a long note to another page, line breaks and all", async () => {
    const note = `One.\n\n${"word ".repeat(900)}end`;
    const c = { ...defaultCaption(), narrativeOverride: note };
    const t = await pages(await calculatorWorksheet(defaultInputs(), c));
    expect(t.length).toBeGreaterThan(2);
    expect(t.at(-1)).toContain("end");
  });
  it("puts insurance and child care shares in Line 12, not Line 14", () => {
    const i = {
      ...defaultInputs(),
      parentAGrossMonthly: 4000,
      parentBGrossMonthly: 4000,
      childcareMonthly: 500,
      childcarePaidBy: "parent_a" as const,
    };
    const o = calculate(i);
    const w = worksheetLines(i, 0, o);
    expect(w.l12[1]).toBe(o.allInMonthly);
    expect(w.l14).toEqual([null, null]);
  });
});
