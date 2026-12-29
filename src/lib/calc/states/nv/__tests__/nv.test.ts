import { describe, expect, it } from "vitest";
import { calculateNv, nvBase, nvLowIncome, nvLowIncomeRow, nvRates } from "../calc";

// Amounts printed on the 2026 low-income schedule, nvcourts.gov.
const PRINTED: Record<number, number[]> = {
  1: [
    105, 111, 117, 123, 129, 136, 142, 149, 155, 162, 169, 176, 184, 191, 199, 206, 214, 222, 230,
    239, 247, 256, 264, 273, 282, 291, 300, 310, 319,
  ],
  2: [
    145, 153, 161, 169, 178, 186, 195, 204, 214, 223, 233, 243, 253, 263, 273, 284, 295, 306, 317,
    328, 340, 351, 363, 375, 388, 400, 413, 426, 439,
  ],
  3: [
    171, 181, 190, 200, 210, 220, 231, 242, 252, 264, 275, 287, 299, 311, 323, 335, 348, 361, 374,
    388, 401, 415, 429, 444, 458, 473, 488, 503, 519,
  ],
  4: [
    184, 194, 205, 215, 226, 237, 249, 260, 272, 284, 296, 309, 321, 334, 348, 361, 375, 389, 403,
    418, 432, 447, 462, 478, 494, 509, 526, 542, 559,
  ],
  6: [
    211, 222, 234, 246, 258, 271, 284, 297, 311, 324, 339, 353, 367, 382, 397, 413, 429, 444, 461,
    477, 494, 511, 528, 546, 564, 582, 601, 619, 638,
  ],
  10: [
    263, 278, 293, 308, 323, 339, 355, 372, 388, 406, 423, 441, 459, 478, 497, 516, 536, 556, 576,
    597, 618, 639, 661, 683, 705, 728, 751, 774, 798,
  ],
};
const INCOMES = [
  998, 1033, 1069, 1104, 1140, 1176, 1211, 1247, 1283, 1318, 1354, 1389, 1425, 1461, 1496, 1532,
  1568, 1603, 1639, 1674, 1710, 1746, 1781, 1817, 1853, 1888, 1924, 1959, 1995,
];

describe("Nevada, NAC chapter 425", () => {
  it("tiers for one to four children, NAC 425.140(1)-(4)", () => {
    // 6,000 / 4,000 / 2,000 through the three tiers of a $12,000 income.
    expect(nvBase(12000, 1)).toBe(960 + 320 + 80);
    expect(nvBase(12000, 2)).toBe(1320 + 440 + 120);
    expect(nvBase(12000, 3)).toBe(1560 + 520 + 120);
    expect(nvBase(12000, 4)).toBe(1680 + 560 + 140);
    expect(nvBase(6000, 1)).toBe(960);
    expect(nvBase(10000, 1)).toBe(1280);
  });

  it("each child past four adds 2, 1 and 0.5 points, NAC 425.140(5)", () => {
    expect(nvRates(5)).toEqual([30, 15, 7.5]);
    expect(nvRates(6)).toEqual([32, 16, 8]);
  });

  it("primary custody: only the other parent pays, NAC 425.115(2)", () => {
    const r = calculateNv({ incomeA: 9000, incomeB: 5000, withA: 2, withB: 0, joint: 0 });
    expect(r.a.total).toBe(0);
    expect(r.netFromA).toBe(-1100);
  });

  it("joint custody: both obligations, offset, NAC 425.115(3)", () => {
    // A: 6,000 x .22 + 2,000 x .11 = 1,540. B: 4,000 x .22 = 880.
    const r = calculateNv({ incomeA: 8000, incomeB: 4000, withA: 0, withB: 0, joint: 2 });
    expect(r.netFromA).toBe(660);
  });

  it("mixed custody counts the children each parent owes for, NAC 425.115(4)", () => {
    // One lives with A, one is joint. A owes for 1, B owes for 2.
    const r = calculateNv({ incomeA: 5000, incomeB: 5000, withA: 1, withB: 0, joint: 1 });
    expect(r.a.base).toBe(800);
    expect(r.b.base).toBe(1100);
    expect(r.netFromA).toBe(-300);
  });

  it("child care and medical support join the total before the offset, NAC 425.117", () => {
    const r = calculateNv({
      incomeA: 8000,
      incomeB: 4000,
      withA: 0,
      withB: 0,
      joint: 2,
      addedToB: 200,
    });
    expect(r.netFromA).toBe(460);
  });

  it("low-income schedule: every printed row for six columns, NAC 425.145", () => {
    for (const [n, amounts] of Object.entries(PRINTED))
      amounts.forEach((amount, i) =>
        expect(nvLowIncomeRow(i, Number(n))).toEqual({ upTo: INCOMES[i], amount }),
      );
  });

  it("low-income rows read 'up to', and stop at both ends", () => {
    expect(nvLowIncome(1000, 1)?.amount).toBe(111);
    expect(nvLowIncome(1033, 1)?.amount).toBe(111);
    expect(nvLowIncome(1034, 1)?.amount).toBe(117);
    expect(nvLowIncome(900, 1)).toBeNull();
    expect(nvLowIncome(1996, 1)).toBeNull();
  });

  it("the low-income schedule is used only when asked, NAC 425.145(1)", () => {
    const base = { incomeA: 0, incomeB: 1500, withA: 1, withB: 0, joint: 0 };
    expect(calculateNv(base).netFromA).toBe(-240);
    expect(calculateNv({ ...base, useLowIncome: true }).netFromA).toBe(-206);
  });
});
