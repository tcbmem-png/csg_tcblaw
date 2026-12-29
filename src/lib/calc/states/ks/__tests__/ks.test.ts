import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { calculateKs, ksDirectPercent, ksExtended, ksGross, ksRow, ksTimePercent } from "../calc";
import { KS_SCHEDULE } from "../scale";

const incomes = [
  ...Array.from({ length: 40 }, (_, i) => 50 + i * 50),
  ...Array.from({ length: 160 }, (_, i) => 2100 + i * 100),
];

// No free official calculator was found on December 29, 2026. These follow the text of the Guidelines.
describe("Kansas schedules (Appendix II)", () => {
  it("holds the court's six schedules exactly", () => {
    const text = KS_SCHEDULE.map((f) =>
      f.map((r, i) => [incomes[i], ...r].join("x")).join("\n"),
    ).join("\n\n");
    expect(createHash("sha256").update(text).digest("hex").slice(0, 16)).toBe("92ffff5006651a80");
  });

  it("reads the nearest row (VI.J.2)", () => {
    expect([24, 25, 74, 75, 1999, 2000, 2049, 2050, 2149, 2150, 18000, 30000].map(ksRow)).toEqual([
      -1, 0, 0, 1, 39, 39, 39, 40, 40, 41, 199, 199,
    ]);
    for (const [i, n] of incomes.entries()) expect(ksRow(n)).toBe(i);
  });

  it("meets the extended formula at the top of every schedule", () => {
    for (let n = 1; n <= 6; n++)
      for (const ages of [
        [1, 0, 0],
        [0, 1, 0],
        [0, 0, 1],
      ] as [number, number, number][])
        expect(Math.abs(ksExtended(18000, ages, n) - ksGross(18000, ages, n))).toBeLessThan(5);
  });
});

describe("Kansas steps", () => {
  it("adds each child's amount by age and splits it (IV.B, D.3 to D.5)", () => {
    const r = calculateKs({
      a: { gross: 2000 },
      b: { gross: 4000 },
      ages: [1, 0, 1],
      nightsA: 365,
    });
    const row = KS_SCHEDULE[1][ksRow(6000)];
    expect(r.gross).toBe(row[0] + row[2]);
    expect([r.share.a, r.share.b, r.payer]).toEqual([33.3, 66.7, "b"]);
    expect(r.support).toBe(Math.round((r.gross * 66.7) / 100));
  });

  it("credits the insurance and child care the paying parent covers (I.1)", () => {
    const base = { ages: [1, 0, 0] as [number, number, number], nightsA: 365 };
    const plain = calculateKs({ ...base, a: { gross: 3000 }, b: { gross: 3000 } });
    const r = calculateKs({
      ...base,
      a: { gross: 3000, childCare: 400 },
      b: { gross: 3000, insurance: 150 },
    });
    expect(r.support - plain.support).toBe(75 + 200 - 150);
  });

  it("steps the parenting time table (IV.H.2)", () => {
    expect([34, 35, 39, 40, 44, 45, 49].map(ksTimePercent)).toEqual([0, 10, 10, 20, 20, 30, 30]);
    const at = (nightsB: number) =>
      calculateKs({
        a: { gross: 3000 },
        b: { gross: 4000 },
        ages: [0, 1, 0],
        nightsA: 365 - nightsB,
      }).percent;
    expect([127, 128, 145, 146, 164, 165].map(at)).toEqual([0, 10, 10, 20, 20, 30]);
  });

  it("splits the difference at equal time (VI.E.3)", () => {
    const r = calculateKs({
      a: { gross: 5000 },
      b: { gross: 3000 },
      ages: [0, 2, 0],
      nightsA: 183,
    });
    expect([r.equal, r.payer]).toEqual([true, "a"]);
    expect(r.support).toBe(Math.round((r.mine.a - r.mine.b) / 2));
  });

  it("adds the direct expense percentage for the parent who does not buy (VI.F.3)", () => {
    expect([4690, 4691, 8124, 8125].map(ksDirectPercent)).toEqual([7, 10.5, 10.5, 15]);
    const run = (direct: "shared" | "a" | "b") =>
      calculateKs({
        a: { gross: 5000 },
        b: { gross: 3000 },
        ages: [0, 2, 0],
        nightsA: 183,
        direct,
      });
    const add = Math.round(run("shared").gross * 0.105);
    expect(run("b").support).toBe(run("shared").support + add);
    // Parent A buys, so Parent B's part comes off what A owes, and can turn the payment around.
    const owed = run("shared").support - add;
    expect(run("a").support).toBe(Math.abs(owed));
    expect(run("a").payer).toBe(owed >= 0 ? "a" : "b");
  });

  it("uses the larger family's schedule for the paying parent's other children (IV.F)", () => {
    const r = calculateKs({
      a: { gross: 3000, otherChildren: 3 },
      b: { gross: 4000, otherChildren: 2 },
      ages: [1, 0, 0],
      nightsA: 365,
    });
    expect(r.gross).toBe(KS_SCHEDULE[2][ksRow(7000)][0]);
    expect(r.support).toBeLessThan(r.withoutMore);
  });

  it("flags support above what is left over the poverty guideline (VI.G)", () => {
    const at = (gross: number) =>
      calculateKs({ a: { gross: 2000 }, b: { gross }, ages: [0, 0, 1], nightsA: 365 });
    expect([at(1500).available, at(1500).overAbility, at(3000).overAbility]).toEqual([
      170,
      true,
      false,
    ]);
  });
});
