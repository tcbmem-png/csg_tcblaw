import { describe, expect, it } from "vitest";
import fixtures from "../fixtures.json";
import { calculateUt, utBase, utCare, utLow, type UtCustody, type UtInputs } from "../calc";
import { UT_BASE, UT_LOW } from "../scale";

type Case = Record<string, number | undefined>;
interface Fixture {
  in: Case;
  /** Sole custody: what Parent A and Parent B would each pay without custody. */
  awards?: number[];
  /** Joint or split custody. */
  award?: number;
  who?: string | null;
  spouse?: Partial<Record<"a" | "b", number[]>>;
  others?: number[];
}

function inputs(f: Fixture): UtInputs {
  const c = f.in;
  const parent = (w: "a" | "b") => ({
    gross: c[w],
    support: c[`c${w}`],
    alimony: c[`l${w}`],
    otherChildren: c[`o${w}`],
    spouse: {
      gross: f.spouse?.[w]?.[0],
      support: f.spouse?.[w]?.[1],
      alimony: f.spouse?.[w]?.[2],
    },
  });
  const custody: UtCustody =
    c.na !== undefined
      ? { kind: "joint", nightsWithA: c.na }
      : c.sa !== undefined
        ? { kind: "split", withA: c.sa }
        : { kind: "sole", with: "a" };
  return { a: parent("a"), b: parent("b"), children: c.n ?? 1, custody };
}

describe("Utah, against the state's calculator, version 6_2_1, December 29, 2026", () => {
  it.each((fixtures as Fixture[]).map((f, i) => [i, f] as const))("family %i", (_, f) => {
    const r = calculateUt(inputs(f));
    if (f.awards) expect([r.a.sole, r.b.sole]).toEqual(f.awards);
    if (f.award !== undefined) expect(r.award).toBe(f.award);
    if (f.who !== undefined) expect(r.payer).toBe(f.who);
    if (f.others) expect([r.a.otherChildren, r.b.otherChildren]).toEqual(f.others);
  });
});

describe("Utah rules", () => {
  it("holds both tables (§§ 81-6-304, -305)", () => {
    expect(UT_BASE).toHaveLength(221);
    expect(UT_LOW).toHaveLength(88);
    expect([...UT_BASE, ...UT_LOW].every((r) => r.amounts.length === 6)).toBe(true);
    expect(utBase(1950, 1)).toBe(0);
    expect(utBase(8000, 2)).toBe(1442);
    expect(utBase(250000, 6)).toBe(13472);
    expect(utLow(1965, 1)).toBeNull();
    expect(utLow(1965, 2)).toBe(471);
    expect(utLow(2451, 6)).toBeNull();
  });
  it("counts the lower earner at 183 nights when time is equal (§ 81-6-206)", () => {
    const run = (a: number, b: number) =>
      calculateUt({
        a: { gross: a },
        b: { gross: b },
        children: 3,
        custody: { kind: "joint", nightsWithA: 182.5 },
      });
    expect(run(7000, 2500)).toMatchObject({ payer: "a", award: 453 });
    expect(run(2500, 7000)).toMatchObject({ payer: "b", award: 453 });
  });
  it("needs 111 nights with each parent for joint custody (§ 81-6-206)", () => {
    const run = (nightsWithA: number) =>
      calculateUt({
        a: { gross: 5000 },
        b: { gross: 3000 },
        children: 1,
        custody: { kind: "joint", nightsWithA },
      });
    expect(run(110)).toMatchObject({ jointAllowed: false, payer: null, total: 0 });
    expect(run(111).jointAllowed).toBe(true);
  });
  it("adds the minimal child care award from 2027, not with the low table (§§ 81-6-209, -306)", () => {
    expect(utCare(4752, [1, 0, 0, 0])).toBe(225);
    expect(utCare(4753, [1, 1, 1, 1])).toBe(325 + 313 + 300 + 300);
    expect(utCare(14999, [0, 0, 0, 2])).toBe(650);
    expect(utCare(15000, [0, 1, 0, 0])).toBe(375);
    const run = (gross: number) =>
      calculateUt({
        a: { gross: 3000 },
        b: { gross },
        children: 2,
        custody: { kind: "sole", with: "a" },
        careAges: [0, 1, 0, 1],
      });
    expect(run(5000)).toMatchObject({ award: 901, care: 643, total: 1544, careBarred: false });
    expect(run(1500)).toMatchObject({ award: 209, care: 0, total: 209, careBarred: true });
  });
  it("splits premiums and child care in half (§§ 81-6-208, -209)", () => {
    const r = calculateUt({
      a: { gross: 3000, childCare: 500 },
      b: { gross: 5000, premium: 200 },
      children: 1,
      custody: { kind: "sole", with: "a" },
    });
    expect(r.shared).toEqual({ from: "b", amount: 150 });
  });
  it("asks nothing of empty input", () => {
    const custody = { kind: "sole", with: "a" } as const;
    expect(calculateUt({ a: {}, b: {}, children: 1, custody }).total).toBe(0);
  });
});
