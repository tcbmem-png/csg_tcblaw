import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  calculateVt,
  vtAfterTax,
  vtExpenditure,
  vtPartial,
  vtSelfEmployment,
  VT_RESERVE,
  type VtParent,
} from "../calc";
import { VT_INTACT, VT_SHARED, VT_SOLE } from "../scale";

const start = (i: number, first: number) =>
  first === 0 ? (i === 0 ? 0 : i === 1 ? 1 : 75 + (i - 2) * 50) : first + i * 50;
const print = (t: readonly (readonly number[])[], first: number) =>
  createHash("sha256")
    .update(t.map((r, i) => [start(i, first), ...r].join("x")).join("\n"))
    .digest("hex")
    .slice(0, 16);

type Row = number[];
/**
 * Copied by script from the state's calculator (childsupportcalculator.ahs.state.vt.us, expert view)
 * on December 29, 2026, made-up families only. Family: percent of nights with B, children, then for
 * A and B: wages, self-employment, untaxed, spousal paid, other support, health, other children,
 * costs. Result: A and B after tax, A and B line 4, table, share, support ("DBC": A may owe), and
 * what A would pay.
 */
const STATE = [
  [
    [34.7, 4, [2061, 0, 0, 0, 0, 449, 5, 0], [7016, 0, 0, 0, 0, 0, 0, 154]],
    "2790.00x5898.00x2341.00x5898.00x2498.00x3280.31x1826.10x745.00",
  ],
  [
    [26.8, 1, [5058, 0, 0, 0, 140, 0, 0, 0], [13105, 0, 223, 0, 0, 0, 5, 0]],
    "4237.00x9663.00x4097.00x9663.00x1696.00x1534.82x907.58x907.58",
  ],
  [
    [27.8, 5, [2061, 0, 0, 0, 0, 209, 0, 0], [2234, 0, 0, 0, 504, 0, 0, 0]],
    "2816.00x2967.00x2607.00x2463.00x2383.00x1736.49x802.40x802.40",
  ],
  [
    [42.5, 4, [4988, 0, 0, 899, 73, 0, 0, 96], [1514, 0, 0, 158, 0, 0, 0, 0]],
    "3862.00x2196.00x3720.23x2183.91x2314.00x1319.42xDBCx155.76",
  ],
  [
    [29.8, 2, [2392, 4033, 643, 0, 0, 0, 0, 0], [854, 4885, 0, 0, 0, 0, 0, 0]],
    "5738.00x4542.00x5714.40x4513.41x2478.00x1640.27x554.76x554.76",
  ],
  [
    [46.3, 5, [5608, 0, 0, 0, 0, 499, 3, 128], [7922, 503, 0, 0, 0, 0, 0, 0]],
    "4976.00x6873.00x4477.00x6870.06x3411.00x3782.66x1413.72x1413.72",
  ],
  [
    [28.4, 6, [943, 0, 0, 0, 330, 0, 0, 853], [6666, 5925, 0, 0, 140, 0, 0, 0]],
    "1571.00x9279.00x1241.00x9104.33x3885.00x5879.12x4290.31x0.00",
  ],
  [
    [0, 2, [3383, 0, 0, 0, 0, 250, 2, 185], [5166, 0, 0, 319, 0, 0, 0, 0]],
    "3427.00x3903.00x3177.00x3878.60x1756.00x1268.98x1268.98x1268.98",
  ],
  [
    [38, 1, [1735, 0, 0, 0, 0, 256, 0, 238], [2782, 0, 0, 0, 0, 260, 0, 0]],
    "2064.00x2684.00x1808.00x2424.00x965.00x965.42x415.37x212.00",
  ],
  [
    [46.3, 3, [3270, 0, 0, 0, 0, 0, 0, 0], [3128, 0, 0, 0, 122, 0, 0, 856]],
    "3358.00x3310.00x3358.00x3188.00x2178.00x2007.96xDBCx360.66",
  ],
  [
    [28.6, 5, [7059, 0, 0, 0, 0, 0, 0, 0], [7695, 3590, 0, 0, 0, 0, 3, 858]],
    "6013.00x8497.00x6013.00x8475.99x3859.00x3282.97x835.68x835.68",
  ],
  [
    [32.8, 1, [10561, 0, 0, 0, 0, 116, 6, 483], [7360, 0, 0, 0, 239, 295, 0, 0]],
    "7891.00x5871.00x7775.00x5337.00x1635.00x1586.99x782.57x782.57",
  ],
  [
    [27.6, 6, [4973, 0, 0, 0, 0, 0, 6, 0], [2296, 0, 0, 0, 0, 0, 0, 0]],
    "4580.00x3005.00x4580.00x3005.00x2601.00x2293.43x1281.22x1281.22",
  ],
  [
    [0, 3, [6921, 0, 0, 0, 0, 0, 4, 0], [9578, 0, 0, 0, 0, 0, 0, 0]],
    "6001.00x6924.00x6001.00x6924.00x2932.00x1919.19x1919.19x1919.19",
  ],
  [
    [26.8, 2, [12896, 0, 0, 0, 0, 0, 0, 0], [3228, 0, 0, 0, 0, 165, 3, 0]],
    "9402.00x3188.00x9402.00x3023.00x2572.00x605.70xDBCx345.53",
  ],
  [
    [34, 2, [1522, 0, 0, 0, 0, 0, 0, 0], [1417, 0, 0, 0, 0, 0, 0, 0]],
    "2195.00x2106.00x2195.00x2106.00x1470.00x1079.69x329.99x329.99",
  ],
  [
    [29.7, 4, [3146, 0, 0, 0, 177, 0, 0, 0], [8159, 0, 0, 0, 0, 0, 5, 0]],
    "3393.00x6631.00x3216.00x6631.00x2523.00x2085.12x983.60x983.60",
  ],
  [
    [0, 1, [1483, 0, 0, 0, 0, 229, 1, 854], [6507, 5451, 735, 0, 0, 294, 4, 399]],
    "1920.00x8846.00x1691.00x8520.10x1268.00x2046.88x2046.88x95.00",
  ],
  [
    [25.4, 2, [4789, 0, 0, 0, 610, 0, 4, 0], [12543, 0, 0, 0, 0, 0, 0, 0]],
    "4134.00x9189.00x3524.00x9189.00x2567.00x3193.34x2313.12x1928.00",
  ],
  [
    [26.8, 4, [4545, 2558, 0, 0, 226, 0, 1, 0], [5217, 0, 0, 0, 0, 205, 0, 59]],
    "5834.00x4598.00x5593.03x4393.00x2984.00x2249.57x1086.97x1086.97",
  ],
  [
    [44.9, 1, [2258, 0, 0, 402, 0, 419, 0, 0], [590, 0, 0, 0, 0, 0, 0, 490]],
    "2131.00x891.00x1681.25x891.00x588.00x475.25xDBCx85.25",
  ],
  [
    [26.5, 4, [7171, 0, 0, 0, 306, 0, 1, 0], [1548, 0, 0, 0, 0, 473, 0, 331]],
    "5993.00x2404.00x5687.00x1931.00x2428.00x1184.29xDBCx34.62",
  ],
  [
    [0, 3, [6825, 2269, 0, 0, 0, 0, 4, 0], [6330, 0, 0, 0, 0, 0, 4, 597]],
    "7276.00x4862.00x7262.72x4862.00x2336.00x1077.12x1077.12x1077.12",
  ],
  [
    [0, 1, [9186, 1345, 0, 0, 0, 378, 2, 0], [506, 0, 0, 0, 0, 127, 5, 0]],
    "7913.00x514.00x7527.13x387.00x1166.00x76.47xDBCx76.47",
  ],
  [
    [49.2, 5, [4321, 0, 0, 0, 0, 0, 3, 0], [11641, 0, 0, 0, 0, 196, 0, 332]],
    "4061.00x8892.00x4061.00x8696.00x3660.00x4567.68x1534.60x1534.60",
  ],
  [
    [41.8, 1, [3142, 0, 0, 0, 0, 0, 4, 575], [4770, 0, 0, 0, 0, 0, 0, 134]],
    "2883.00x4012.00x2883.00x4012.00x1120.00x1736.04x899.80x899.80",
  ],
  [
    [34.5, 2, [4272, 0, 0, 0, 0, 290, 5, 724], [2349, 0, 0, 0, 0, 0, 0, 0]],
    "3710.00x2739.00x3420.00x2739.00x1495.00x1844.55x1070.89x1070.89",
  ],
  [
    [28, 4, [945, 0, 0, 0, 0, 0, 5, 523], [4853, 0, 0, 493, 0, 0, 0, 612]],
    "1571.00x4007.00x1571.00x3969.29x2109.00x3605.44x2143.09x0.00",
  ],
  [
    [31.8, 6, [4277, 0, 652, 865, 244, 0, 1, 57], [1394, 5822, 0, 0, 0, 0, 0, 86]],
    "4333.00x5905.00x4022.83x5870.93x3597.00x3621.45x1819.68x1819.68",
  ],
  [
    [26.9, 5, [1080, 0, 0, 0, 193, 0, 2, 0], [1314, 0, 0, 835, 0, 0, 0, 0]],
    "1824.00x813.00x1631.00x749.12x938.00x585.20xDBCx35.00",
  ],
] as unknown as [[number, number, Row, Row], string][];
const parent = (x: Row): VtParent => ({
  gross: x[0],
  selfEmployment: x[1],
  untaxed: x[2],
  spousalPaid: x[3],
  otherSupport: x[4],
  health: x[5],
  otherChildren: x[6],
  costs: x[7],
});

describe("Vermont", () => {
  it("holds the state's tables, by fingerprint", () => {
    expect(VT_SOLE.length + VT_SHARED.length + VT_INTACT.length).toBe(1790);
    expect(print(VT_SOLE, 0)).toBe("b379587961e693b3");
    expect(print(VT_SHARED, 0)).toBe("7619f8c1139e8c62");
    expect(print(VT_INTACT, 625)).toBe("de28cfccf084d833");
  });

  it.each(STATE)("matches the state's calculator: %j", ([percentB, children, a, b], state) => {
    const r = calculateVt({ a: parent(a), b: parent(b), children, percentB });
    const t = state.split("x");
    const f = (n: number) => n.toFixed(2);
    expect([
      f(r.lines.a.afterTax),
      f(r.lines.b.afterTax),
      f(r.lines.a.unadjusted),
      f(r.lines.b.unadjusted),
      f(r.table),
      f(r.before),
    ]).toEqual(t.slice(0, 6));
    /** The state's calculator leaves out the § 657(c) limit and the form's $50. */
    if (r.payer === "a") expect(f(r.support)).toBe(f(Math.max(50, Number(t[7]))));
    else if (t[6] === "DBC") expect(r.support).toBeLessThanOrEqual(50);
    else {
      expect(f(Math.min(r.kind === "shared" ? r.raw : r.owed, r.left))).toBe(t[6]);
      expect(f(r.support)).toBe(r.cap === undefined ? t[6] : f(Math.min(r.cap, r.left)));
    }
  });

  it("never lets shared custody cost more than the plain share, § 657(c)", () => {
    const base = { a: { gross: 1500 }, b: { gross: 9000 }, children: 2 };
    for (const percentB of [25, 26, 28, 30, 35]) {
      const r = calculateVt({ ...base, percentB });
      expect(r.support).toBeLessThanOrEqual(Math.round(r.share.b * r.table * 100) / 100);
    }
  });

  it("takes back part of the credit under 30% of nights, § 657(b)", () => {
    expect([24.9, 25, 26, 27, 28, 29, 30].map((p) => Number(vtPartial(p).toFixed(2)))).toEqual([
      0, 0.1, 0.08, 0.06, 0.04, 0.02, 0,
    ]);
  });

  it("keeps the reserve for whichever parent pays, § 656(b), (c)", () => {
    const low = calculateVt({ a: { gross: 4000 }, b: { gross: 1500 }, children: 1, percentB: 0 });
    expect([low.payer, low.support, low.low]).toEqual(["b", 50, true]);
    const zero = calculateVt({ a: { gross: 0 }, b: { gross: 0 }, children: 1, percentB: 0 });
    expect(zero.combined).toBe(0);
    expect(VT_RESERVE).toBe(1596);
  });

  it("sets one home's support against the other in split custody, § 657(e)", () => {
    const i = { a: { gross: 3000 }, b: { gross: 6000 }, children: 3, percentB: 0 };
    const r = calculateVt({ ...i, splitA: 2 });
    expect(r.payer).toBe("b");
    expect(r.support).toBeCloseTo(r.before - r.back, 1);
  });

  it("reads the edges of the tables", () => {
    expect(vtExpenditure(624.99, 1)).toBe(0);
    expect(vtExpenditure(625, 1)).toBe(VT_INTACT[0][0]);
    expect(vtExpenditure(90000, 1)).toBe(VT_INTACT[VT_INTACT.length - 1][0]);
    expect(vtAfterTax(0, "sole", 0)).toBe(0);
    expect(vtSelfEmployment(0, 40000)).toBe(1176.19);
    expect(vtSelfEmployment(16000, 1000)).toBe(0);
  });
});
