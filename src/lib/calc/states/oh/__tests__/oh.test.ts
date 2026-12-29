import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  calculateOh,
  ohBasic,
  ohCareCredit,
  ohCareCreditOld,
  ohRow,
  ohShaded,
  type OhAge,
  type OhInputs,
} from "../calc";
import fixtures from "../fixtures.json";
import rows from "../rows.json";

const AGE: Record<string, OhAge> = {
  a: "infant",
  b: "toddler",
  c: "preschool",
  d: "school",
};
type Family = (number | [string, number, number][])[];

/** Children; pairs for Parents A and B: gross, other children, insurance, spousal support; 90 nights for A;
 * benefits through A; child care by age, A's and B's cost. Then from the state's calculator: combined income (line
 * 16), schedule amount (18b), A's basic support (18d), A's and B's tax credits (21g), care added (21j), A's yearly
 * support (22), and A's monthly support and cash medical (24, 27). Parent A pays. */
describe("Ohio, against the state's calculator, December 29, 2026", () => {
  const all = fixtures as unknown as Family[];
  it("is the set copied from the state's calculator", () => {
    const print = createHash("sha256").update(JSON.stringify(all)).digest("hex");
    expect(print.slice(0, 16)).toBe("39f70c82f01af7e3");
  });
  it.each(all.map((f, i) => [i, f] as const))("family %i", (_, f) => {
    const n = f as unknown as number[];
    const care = (f[11] as unknown as [string, number, number][]).map(([age, a, b]) => ({
      age: AGE[age],
      a,
      b,
    }));
    const side = (k: number) => ({
      gross: n[1 + k],
      otherChildren: n[3 + k],
      insurance: n[5 + k],
      spousalSupport: n[7 + k],
    });
    const family: OhInputs = {
      a: side(0),
      b: side(1),
      children: n[0],
      payer: "a",
      ninety: n[9] === 1,
      derivative: n[10],
      care,
      // The state's calculator uses the federal credit rates before 2026.
      oldCredits: true,
    };
    const r = calculateOh(family);
    const got = [
      r.combined,
      r.together,
      r.basic,
      r.credits,
      r.careAdded,
      r.annual,
      r.monthly,
      r.medical,
    ];
    expect(got).toEqual([n[12], n[13], n[14], Number((n[15] + n[16]).toFixed(2)), ...n.slice(17)]);
    // The same family with the parents' places traded.
    const turned = calculateOh({
      ...family,
      a: family.b,
      b: family.a,
      payer: "b",
      care: care.map((c) => ({ ...c, a: c.b, b: c.a })),
    });
    expect([turned.annual, turned.total]).toEqual([r.annual, r.total]);
  });
});

describe("Ohio schedule", () => {
  it("matches the state's calculator at 600 rows", () => {
    const list = rows.flatMap((at, i) =>
      at.map((k) => `${(i + 1) * 1000 + k}:${ohRow(8400 + 600 * k, i + 1)}`),
    );
    expect(list).toHaveLength(600);
    const print = createHash("sha256").update(list.join(";")).digest("hex");
    expect(print.slice(0, 16)).toBe("34991d06aa5b0d41");
  });
  it("takes the matching part between two rows (R.C. 3119.05(G)(2))", () => {
    expect(ohBasic(52000, 2)).toBe(10526.01);
    expect(ohBasic(50000, 1)).toBe(8457.66);
    expect(ohBasic(8399, 1)).toBe(960);
  });
  it("uses the three-child amount times 1.44 for seven (R.C. 3119.05(C)(4))", () => {
    expect(ohBasic(52000, 7)).toBe(15157.45);
    expect(ohBasic(90000, 9)).toBe(35914.79);
  });
  it("ends the shaded area where the state's calculator does", () => {
    const ends = [39000, 74400, 91200, 108000, 121800, 133200];
    ends.forEach((x, i) =>
      expect([ohShaded(x, i + 1), ohShaded(x + 1, i + 1)]).toEqual([true, false]),
    );
  });
  it("figures child care credits as the state's calculator does", () => {
    expect(ohCareCreditOld(14000, 5000, 1)).toBe(2100);
    expect(ohCareCreditOld(20000, 6000, 2)).toBe(2400);
    expect(ohCareCreditOld(39000, 4000, 1)).toBe(825);
    expect(ohCareCreditOld(43000, 3000, 1)).toBe(600);
  });
  it("uses the current federal rates (26 U.S.C. § 21(a)(2)) and Ohio's part (R.C. 5747.054)", () => {
    expect(ohCareCredit(15000, 3000, 1)).toBe(3000); // 50%, doubled
    expect(ohCareCredit(15001, 3000, 1)).toBe(2940); // 49%, doubled
    expect(ohCareCredit(31000, 5000, 1)).toBe(1575); // 42% of $3,000, and a quarter
    expect(ohCareCredit(60000, 9000, 2)).toBe(2100); // 35%
    expect(ohCareCredit(75001, 9000, 2)).toBe(2040); // 34%
    expect(ohCareCredit(200000, 9000, 2)).toBe(1200); // 20%
  });
  it("lets a parent type their own credits, and stops above $336,000", () => {
    const base: OhInputs = {
      a: { gross: 52000 },
      b: { gross: 31000 },
      children: 2,
      payer: "a",
      ninety: false,
      care: [{ age: "infant", b: 5000 }],
    };
    expect(calculateOh({ ...base, oldCredits: true }).annual).toBe(12538.51);
    // $5,000 less $1,575, half of it.
    expect(calculateOh(base).annual).toBe(12238.51);
    expect(calculateOh({ ...base, credits: 0 }).annual).toBe(13026.01);
    expect(calculateOh({ ...base, a: { gross: 336001 }, b: {} }).overTop).toBe(true);
  });
});
