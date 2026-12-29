import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { calculateNj, njBasic, njChildCare, njWithholding, type NjInputs } from "../calc";
import { NJ_SCHEDULE, NJ_WITHHOLDING } from "../scale";
import fixtures from "./fixtures.json";

const hash = (t: string) => createHash("sha256").update(t).digest("hex").slice(0, 16);
const at = (a: number, b: number, children: number, more: Partial<NjInputs> = {}) =>
  calculateNj({ a: { gross: a }, b: { gross: b }, children, nightsB: 0, ...more });

describe("New Jersey (Rule 5:6A, Appendix IX)", () => {
  it("holds Appendix IX-F and IX-H exactly as the courts print them", () => {
    const sched = NJ_SCHEDULE.map((r, i) => [180 + i * 10, ...r].join("x"));
    expect(hash(sched.join("\n"))).toBe("0e58511285c8d9e9");
    const tax = NJ_WITHHOLDING.map((r, i) => [100 + i * 10, ...r].join("x"));
    expect(hash(["0x0x0x0x0x0x0x0x0x0", ...tax].join(";"))).toBe("65a10522249f4473");
  });

  it("reads the nearest row, $5 and up to the next (App. IX-B line 8)", () => {
    expect(njBasic(446, 1)).toBe(njBasic(450, 1));
    expect(njBasic(444, 1)).toBe(njBasic(440, 1));
    expect(njBasic(9000, 2)).toBe(719);
  });

  it("follows the state's QuickCalc on 300 made-up families, run December 29, 2026", () => {
    // QuickCalc reads the row below, so this checks `quick`. Its own tax figures run about $1 apart
    // from the printed table, which moves some answers. Every miss is counted here.
    let exact = 0;
    let within2 = 0;
    let most = 0;
    let run = 0;
    for (const [a, b, children, , percent, state] of fixtures as (number | null)[][]) {
      if (state == null) continue; // 28% exactly: QuickCalc calls it too few nights.
      const r = at(a!, b!, children!, { nightsB: percent! * 3.65 });
      // QuickCalc prints $0 where the court would set $5 or more (App. IX-A ¶ 20(a)).
      const low = state === 0 && (r.courtOnly || r.quick === 5);
      const gap = low ? 0 : Math.abs(r.quick - state);
      run++;
      if (gap === 0) exact++;
      if (gap <= 2) within2++;
      most = Math.max(most, gap);
    }
    expect({ run, exact, within2, most }).toMatchInlineSnapshot(`
      {
        "exact": 242,
        "most": 24,
        "run": 299,
        "within2": 290,
      }
    `);
  });

  it("averages the order with and without other children (lines 22 to 24)", () => {
    const quick = (a: number, b: number, k: number, oa: number, ob: number, pct = 0) =>
      calculateNj({
        a: { gross: a, otherChildren: oa },
        b: { gross: b, otherChildren: ob },
        children: k,
        nightsB: pct * 3.65,
      }).quick;
    // From QuickCalc, December 29, 2026.
    expect(quick(800, 1200, 2, 0, 100)).toBe(243);
    expect(quick(1200, 1500, 3, 200, 0)).toBe(333);
    expect(quick(900, 1800, 1, 0, 200, 40)).toBe(150);
    expect(quick(1600, 900, 2, 100, 100, 45)).toBe(-15);
  });

  it("keeps $460 a week for the parent who pays, unless the other home is short too", () => {
    const r = at(1100, 560, 1);
    expect([r.reserve, r.support, r.quick]).toEqual([true, 22, 22]);
    expect(at(300, 560, 1).reserve).toBe(false);
    expect(at(1100, 400, 1).support).toBe(5);
  });

  it("starts shared parenting at 104 nights and tests the household (App. IX-A ¶ 14(e))", () => {
    const nights = (nightsB: number) => at(1500, 1500, 1, { nightsB }).shared;
    expect([nights(103), nights(104)]).toEqual([false, true]);
    const low = at(500, 900, 2, { nightsB: 150 });
    expect(low.shared).toBe(false);
    expect(low.joint).toBeDefined();
    expect(low.support).toBeGreaterThan(low.joint!);
    expect(at(500, 900, 2, { nightsB: 150, otherAdults: 900 }).shared).toBe(true);
  });

  it("takes the credits off child care (App. IX-E)", () => {
    // $100 a week, $40,000 a year, one child: 37% of $3,000 and half of that again.
    expect(njChildCare(100, 40000 / 52, 1)).toBe(Math.round((5200 - 1110 - 555) / 52));
    expect(njChildCare(40, 200, 1)).toBe(Math.round((2080 * 0.25) / 52));
    expect(njChildCare(200, 110000 / 52, 2)).toBe(Math.round((10400 - 1200 - 240) / 52));
  });

  it("splits added costs and credits the parent who pays them (lines 13 to 21)", () => {
    const base = at(1000, 1500, 2);
    const paid = calculateNj({
      a: { gross: 1000, insurance: 50 },
      b: { gross: 1500, extras: 20 },
      children: 2,
      nightsB: 0,
    });
    const s = base.main.share;
    expect(paid.support).toBe(Math.round((base.main.basic + 70) * s) - 20);
  });

  it("uses the table's lines for claims, and says when it runs out", () => {
    expect([njWithholding(99, 0), njWithholding(800, 0), njWithholding(1200, 2)]).toEqual([
      0, 133, 148,
    ]);
    expect(at(0, 6000, 1).aboveGross).toBe(true);
  });
});
