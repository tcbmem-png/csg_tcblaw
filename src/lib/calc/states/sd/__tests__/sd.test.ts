import { describe, expect, it } from "vitest";
import { ND_TAX } from "../../nd/calc";
import fixtures from "../fixtures.json";
import { calculateSd, SD_BOLD_TO, sdBasic, sdNet, type SdInputs } from "../calc";
import { SD_SCHEDULE } from "../scale";

const run = (i: Partial<SdInputs>) =>
  calculateSd({ a: {}, b: {}, children: 1, custody: { kind: "primary", with: "b" }, ...i });
const nets = (a: number, b: number) => ({ a: { net: a }, b: { net: b } });

/** Children, gross pay and insurance for parent 1 (who pays) and parent 2; then the calculator's
 * nets, percents, schedule amount, both shares, parent 1 alone, support, insurance, total. */
describe("South Dakota, against the state's calculator, December 29, 2026", () => {
  it.each((fixtures as number[][]).map((f, i) => [i, f] as const))("family %i", (_, f) => {
    const [n, ga, gb, ia, ib, na, nb, pa, pb, schedule, sa, , alone, basic, credit, added, total] =
      f;
    // The calculator uses 2026 withholding tables, which run in steps of $20 and up. It stops
    // Social Security tax at 2024's $168,600 a year, so higher pay is left out here.
    const net = (gross: number) => sdNet({ gross }, ND_TAX).net;
    if (ga <= 14050) expect(Math.abs(net(ga) - na)).toBeLessThanOrEqual(3);
    if (gb <= 14050) expect(Math.abs(net(gb) - nb)).toBeLessThanOrEqual(3);
    const r = run({
      a: { net: na, insurance: ia },
      b: { net: nb, insurance: ib },
      children: n,
    });
    expect([r.a.percent, r.b.percent]).toEqual([pa, pb]);
    expect(r.owedByA).toMatchObject({ schedule, share: sa, amount: basic });
    expect(sdBasic(na, n)).toBe(alone);
    expect((r.insuranceOwed?.amount ?? 0) * (r.insuranceOwed?.from === "b" ? -1 : 1)).toBe(
      added - credit,
    );
    expect(r.award).toBe(total);
  });
});

describe("South Dakota, the 2025 Child Support Commission's case examples", () => {
  it.each([
    [1561, 1561, 385, 557],
    [2178, 1766, 486, 726],
    [2917, 1457, 629, 929],
    [3226, 2303, 596, 883],
    [3780, 2746, 670, 992],
    [4443, 3544, 713, 1047],
    [5229, 4291, 796, 1163],
    [9438, 5388, 1316, 1865],
  ])("nets of %i and %i", (paying, other, one, two) => {
    const amount = (children: number) => run({ ...nets(paying, other), children }).owedByA!.amount;
    expect([amount(1), amount(2)]).toEqual([one, two]);
  });
});

describe("South Dakota rules", () => {
  it("holds the schedule (§ 25-7-6.2)", () => {
    expect(SD_SCHEDULE).toHaveLength(582);
    expect([sdBasic(0, 1), sdBasic(950, 1), sdBasic(951, 1)]).toEqual([79, 79, 129]);
    expect([sdBasic(30000, 6), sdBasic(45000, 6), sdBasic(30000, 8)]).toEqual([8449, 8449, 8449]);
  });
  it("marks the rows the reserve sets, $79 rising by $50", () => {
    SD_BOLD_TO.forEach((to, i) => {
      if (i > 0)
        for (let row = 950; row <= to; row += 50) expect(sdBasic(row, i + 1)).toBe(row - 871);
      expect(sdBasic(to + 50, i + 1)).toBeLessThan(to + 50 - 871);
    });
  });
  it("counts retirement up to 10% of gross (§ 25-7-6.7(3))", () => {
    expect(sdNet({ gross: 5000, retirement: 900 }).deductions).toBe(500);
  });
  it("shared parenting (§ 25-7-6.27)", () => {
    const r = run({
      ...nets(4000, 2000),
      children: 2,
      custody: { kind: "shared", nightsWithA: 182.5 },
    });
    // $1,593 × 1.5 = $2,389.50, split 67 and 33, half the nights each.
    expect(r.shared).toMatchObject({ schedule: 1593, raised: 2389.5, a: 800, b: 394 });
    expect(r).toMatchObject({ payer: "a", award: 406 });
    const less = run({
      ...nets(4000, 2000),
      children: 2,
      custody: { kind: "shared", nightsWithA: 185 },
    });
    expect(less.award).toBeLessThan(406);
  });
  it("nights a month (§ 25-7-6.14)", () => {
    const at = (nightsAMonth: number, a = 3000, b = 3000) =>
      run({ ...nets(a, b), custody: { kind: "primary", with: "b", nightsAMonth } });
    expect(at(5).abatement).toBeNull();
    const o = at(10).basic;
    expect(at(10).abatement).toEqual({
      from: Math.round(((o * 12) / 365) * 10 * 0.38),
      to: Math.round(((o * 12) / 365) * 10 * 0.66),
    });
    // Never more than equal time would take off: a quarter of the schedule when one parent earns it all.
    const all = at(14, 3000, 0);
    expect(all.abatement?.to).toBe(all.basic - Math.round(all.basic * 0.75));
  });
  it("some children with each parent (§ 25-7-6.23)", () => {
    const r = run({ ...nets(4000, 2000), children: 3, custody: { kind: "split", withA: 1 } });
    expect(r.award).toBe(r.owedByA!.amount - r.owedByB!.amount);
    expect([r.owedByA!.children, r.owedByB!.children]).toEqual([2, 1]);
  });
  it("splits child care by share (§ 25-7-6.18)", () => {
    const r = run({ a: { net: 3000 }, b: { net: 2000, childCare: 500 } });
    expect(r.careOwed).toEqual({ from: "a", amount: 300 });
  });
  it("turns around when the paying parent's insurance is worth more (§ 25-7-6.16)", () => {
    const r = run({ a: { net: 831, insurance: 300 }, b: { net: 6362 } });
    expect(r).toMatchObject({ payer: "b", award: 264 - 79 });
  });
  it("flags more than half of net income (§ 25-7-6.10(2))", () => {
    expect(run({ ...nets(2000, 0), children: 6 }).hardship).toBe(true);
    expect(run(nets(3000, 3000)).hardship).toBe(false);
  });
  it("asks nothing of empty input", () => {
    expect(run({})).toMatchObject({ award: 0, payer: null });
  });
});
