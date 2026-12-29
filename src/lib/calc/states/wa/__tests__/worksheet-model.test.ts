import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { loadFixtures } from "../../../core/fixtures";
import type { IncomeSharesInputs, IncomeSharesOutputs } from "../../../core/types";
import { waWorksheet, type WaWorksheetInputs, type WaWorksheetResult } from "../worksheet";
import { buildWaWorksheetModel, type WaWorksheetModel } from "../worksheet-model";

const line = (m: WaWorksheetModel, id: string) => m.lines.find((l) => l.line === id)!;

/** June 2026 fixtures use the shared engine's input shape. */
function fromEngine(i: IncomeSharesInputs): WaWorksheetInputs {
  const paid = (who: string) =>
    (i.addOns ?? []).filter((a) => a.paidBy === who).reduce((t, a) => t + a.monthly, 0);
  return {
    net: [i.parentAGrossMonthly, i.parentBGrossMonthly],
    numChildren: i.numChildren,
    payor: i.arpForStandard === "parent_b" ? 1 : 0,
    healthCare: [paid("parent_a"), paid("parent_b")],
  };
}

describe("WA worksheet against the State's calculator", () => {
  const june = loadFixtures<IncomeSharesInputs, IncomeSharesOutputs>(
    new URL("../fixtures.json", import.meta.url),
  );
  it("has all 11 June cases", () => expect(june).toHaveLength(11));
  for (const fx of june) {
    it(`June 16, 2026: ${fx.id}`, () => {
      const r = waWorksheet(fromEngine(fx.inputs as IncomeSharesInputs))!;
      expect(r.transfer).toBe(fx.expected.allInMonthly);
      expect(r.basic).toBe(fx.expected.bcso);
      expect(r.share).toEqual([fx.expected.piA, fx.expected.piB]);
    });
  }

  const live = JSON.parse(
    readFileSync(new URL("../worksheet-live.json", import.meta.url), "utf8"),
  ) as Array<{ inputs: WaWorksheetInputs; expected: Partial<WaWorksheetResult> }>;
  for (const c of live) {
    it(`December 29, 2026: ${JSON.stringify(c.inputs)}`, () => {
      expect(waWorksheet(c.inputs)).toMatchObject(c.expected);
    });
  }
});

describe("WA cited worksheet", () => {
  const m = buildWaWorksheetModel({ net: [4000, 2000], numChildren: 1, payor: 0 })!;

  it("prints the transfer on line 17 and names the payor", () => {
    expect(m.transfer).toBe(699);
    expect(line(m, "17").col1).toBe("$699");
    expect(m.summary).toContain("Parent 1 pays Parent 2 $699");
  });

  it("every line carries a statute, and no internal note reaches the page", () => {
    for (const l of m.lines) {
      expect(l.authority.rcw.length, l.line).toBeGreaterThan(0);
      expect(l.label).not.toMatch(/VERIFY|Taylor/);
      expect(l.derivation).not.toMatch(/VERIFY|Taylor/);
    }
  });

  it("line 5 cites the table and a verified case", () => {
    expect(line(m, "5").authority.rcw).toContain("RCW 26.19.020");
    expect(line(m, "5").authority.cases.some((c) => c.status === "verified")).toBe(true);
  });

  it("says when a line rests on the statute alone", () => {
    expect(line(m, "8 (SSR)").combined).toBe("$2,394");
    expect(line(m, "8 (SSR)").statuteOnly).toBe(true);
    expect(line(m, "19").statuteOnly).toBe(false);
  });

  it("shows line 8d and leaves line 9 alone, as the State's calculator does", () => {
    // Run live December 29, 2026: $3,000 and $4,000, three children, 8d of $455.
    const r = waWorksheet({ net: [3000, 4000], numChildren: 3, payor: 0, otherChildren: [1, 0] })!;
    expect(r.line8d).toEqual([455, null]);
    expect(r.line9).toEqual([606, 1201]);
  });

  it("waits for income", () => {
    expect(buildWaWorksheetModel({ net: [0, 0], numChildren: 1, payor: 0 })).toBeNull();
  });
});
