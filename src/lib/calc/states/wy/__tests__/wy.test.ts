import { describe, expect, it } from "vitest";
import fixtures from "../fixtures.json";
import { calculateWy, WY_TABLES, wyNetIncome, wyTable, type WyCustody } from "../calc";

describe("Wyoming against the state's calculator, December 29, 2026", () => {
  it.each(fixtures.map((f) => [JSON.stringify([f.a, f.b, f.custody]), f] as const))(
    "%s",
    (_, f) => {
      const r = calculateWy({
        a: { net: f.a },
        b: { net: f.b },
        custody: f.custody as WyCustody,
      });
      expect(r.table).toBeCloseTo(f.table, 2);
      expect(Math.abs(r.support - f.support)).toBeLessThan(0.011);
      if (f.support > 0) expect(r.payer).toBe(f.payer);
      expect(r.basicCap).toBeNull();
    },
  );

  it("notes where the state's calculator stops at the basic amount", () => {
    // $100 and $5,000, two children, 270 nights with A. The state shows 1,680.70,
    // then holds support to 1,525.49. § 20-2-304(c) has no such limit.
    const r = calculateWy({
      a: { net: 100 },
      b: { net: 5000 },
      custody: { kind: "nights", children: 2, nightsWithA: 270 },
    });
    expect(r.support).toBeCloseTo(1680.7, 1);
    expect(r.basicCap).toBeCloseTo(1525.49, 2);
  });
});

describe("Wyo. Stat. § 20-2-304", () => {
  it("holds tables that join up at each row", () => {
    // Each row's base is the row before it, run out to the next, within the
    // statute's own rounding. All 35 rows were also run on the state's calculator.
    for (const table of WY_TABLES)
      for (let i = 1; i < table.length; i++) {
        const [from, base, percent] = table[i - 1];
        const end = base + ((table[i][0] - from) * percent) / 100;
        expect(Math.abs(end - table[i][1])).toBeLessThanOrEqual(3);
      }
    expect(wyTable(20000, 9)).toBe(wyTable(20000, 5));
    expect(wyTable(0, 2)).toBe(0);
  });

  it("needs more than 25 percent of the nights on both sides for shared time", () => {
    const at = (nightsWithA: number) =>
      calculateWy({
        a: { net: 3000 },
        b: { net: 3000 },
        custody: { kind: "nights", children: 1, nightsWithA },
      }).method;
    expect(at(91)).toBe("basic");
    expect(at(92)).toBe("shared");
    expect(at(273)).toBe("shared");
    expect(at(274)).toBe("basic");
  });

  it("protects whichever parent pays, § 20-2-304(f)", () => {
    const r = calculateWy({
      a: { net: 1400 },
      b: { net: 1400 },
      custody: { kind: "nights", children: 2, nightsWithA: 0 },
    });
    expect(r.payer).toBe("a");
    expect(r.limited).toBe(true);
    expect(r.support).toBe(70);
  });

  it("works net income from gross, § 20-2-303(a)(iii)", () => {
    // $60,000: taxable 43,400; tax 1,280 + 3,672 = 4,952; payroll 4,590.
    const r = wyNetIncome({ gross: 5000 });
    expect(r.taxes).toBeCloseTo(9542 / 12, 2);
    expect(wyNetIncome({ gross: 5000, untaxed: 200, deductions: 100 }).net).toBeCloseTo(
      r.net + 100,
      2,
    );
    expect(wyNetIncome({ gross: 5000, net: 3000 }).net).toBe(3000);
  });
});
