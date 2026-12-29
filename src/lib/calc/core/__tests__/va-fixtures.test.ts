import { describe, expect, it } from "vitest";
import { loadFixtures } from "../fixtures";
import { incomeShares } from "../income-shares";
import type { IncomeSharesInputs, IncomeSharesOutputs } from "../types";
import { PARENTING_STRATEGIES, type SharedCustodyCrossMultiplyParams } from "../parenting";
import { VA_INCOME_SHARES_SPEC } from "../../states/va/spec";
import { VA_BCSO_SCHEDULE } from "../../states/va/schedule";

describe("VA fixtures, Va. Code § 20-108.2", () => {
  for (const fx of loadFixtures<IncomeSharesInputs, IncomeSharesOutputs>(
    new URL("../../states/va/fixtures.json", import.meta.url),
  )) {
    it(fx.id, () => {
      const out = incomeShares(VA_INCOME_SHARES_SPEC, fx.inputs as IncomeSharesInputs);
      expect(out.errors).toEqual([]);
      expect(out).toMatchObject(fx.expected);
    });
  }

  it("shared formula matches the Guidelines Review Panel's worked example", () => {
    // DCSE worksheet shown to the Panel, November 2017: $1,250 and $1,570, two
    // children, basic obligation $711, 205.5 and 159.5 days. Net $119.20, father pays.
    const r = PARENTING_STRATEGIES.shared_custody_cross_multiply(
      {
        bcso: 711,
        piA: 1570 / 2820,
        piB: 1250 / 2820,
        parentingType: "custom",
        parentADays: 159.5,
        parentBDays: 205.5,
      },
      VA_INCOME_SHARES_SPEC.parenting.params as SharedCustodyCrossMultiplyParams,
    );
    expect(r.netFromA).toBeCloseTo(119.2, 1);
  });

  it("schedule: every $50 from $350 to $42,500, never falling", () => {
    const rows = VA_BCSO_SCHEDULE.slice(1);
    expect(rows.length).toBe(844);
    rows.forEach((r, i) => {
      expect(r[0]).toBe(350 + 50 * i);
      expect(r.length).toBe(7);
      if (i) for (let k = 1; k <= 6; k++) expect(r[k]).toBeGreaterThanOrEqual(rows[i - 1][k]);
    });
  });

  it("schedule: column totals match the Code page", () => {
    // Rows $350 to $3,300 and $39,350 to $42,300, summed on law.lis.virginia.gov.
    const sum = (from: number, to: number) =>
      [1, 2, 3, 4, 5, 6].map((k) =>
        VA_BCSO_SCHEDULE.filter((r) => r[0] >= from && r[0] <= to).reduce((s, r) => s + r[k], 0),
      );
    expect(sum(350, 3300)).toEqual([20967, 31655, 39547, 44173, 48589, 52817]);
    expect(sum(39350, 42300)).toEqual([192540, 279237, 342445, 382515, 420763, 457370]);
  });
});
