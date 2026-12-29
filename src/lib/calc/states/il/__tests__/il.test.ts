import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { calculateIl, ilNet, type IlInputs, type IlParent } from "../calc";
import { IL_NET, IL_SCHEDULE } from "../scale";
import fixtures from "./fixtures.json";

const hash = (t: string) => createHash("sha256").update(t).digest("hex").slice(0, 16);
type Side = (typeof fixtures)[number]["h"];
const side = (o: Side): IlParent => ({
  gross: o.g,
  net: o.net || undefined,
  maintenanceReceived: o.mr,
  maintenancePaid: o.mp,
  oldMaintenance: o.old === 1,
  otherOrders: o.oo,
  otherOrderChildren: o.oc,
  otherChildren: o.fc,
});

describe("Illinois (750 ILCS 5/505)", () => {
  it("holds both 2026 tables exactly as the state's estimator does", () => {
    // The estimator repeats its last row, and starts the schedule with the minimum order.
    const last = <T>(rows: T[]) => [...rows, rows[rows.length - 1]];
    const net = last(IL_NET).map((r, i) => [325 + i * 50, ...r].join("_"));
    expect(hash(net.join(","))).toBe("46250a5043907064");
    const sched = last(IL_SCHEDULE).map((r, i) => [25 + i * 50, ...r].join("_"));
    expect(hash(["0_40_80_120_120_120_120", ...sched].join(","))).toBe("ff8645b69eb2f33d");
  });

  it("matches the state's estimator on made-up families, run December 29, 2026", () => {
    let matched = 0;
    for (const k of fixtures) {
      const r = calculateIl({
        a: { ...side(k.h), insurance: k.ins === "C" ? k.amt : 0, childCare: k.care },
        b: { ...side(k.w), insurance: k.ins === "N" ? k.amt : 0 },
        children: k.c,
        nightsA: k.n,
        rules: 2026,
      });
      if (!k.state) {
        expect(r.courtOnly).toBe(true);
        continue;
      }
      const [homePays, homeIns, awayPays, awayIns, homeNet, awayNet] = k.state;
      expect(r.flow + r.insurance).toBeCloseTo(awayPays + awayIns - homePays - homeIns, 2);
      expect(r.parents.a.net).toBeCloseTo(homeNet, 2);
      expect(r.parents.b.net).toBeCloseTo(awayNet, 2);
      matched++;
    }
    expect(matched).toBeGreaterThan(120);
  });

  const at = (nightsA: number, rules: IlInputs["rules"], more: Partial<IlInputs> = {}) =>
    calculateIl({ a: { gross: 3000 }, b: { gross: 5000 }, children: 2, nightsA, rules, ...more });

  it("starts shared care at 110 nights in 2027, 146 before (§ 505(a)(3.8), P.A. 104-733)", () => {
    expect([at(255, 2027).shared, at(256, 2027).shared]).toEqual([true, false]);
    expect([at(219, 2026).shared, at(220, 2026).shared]).toEqual([true, false]);
  });

  it("raises the side of the parent under 146 nights by the 2027 table", () => {
    const raise = (nightsB: number) => at(365 - nightsB, 2027).raise;
    expect([110, 114, 115, 120, 125, 130, 135, 139, 140, 145, 146].map(raise)).toEqual([
      10, 10, 9, 8, 7, 6, 4, 4, 2, 2, 0,
    ]);
    const r = at(235, 2027);
    const total = r.basic * 1.5;
    const own = total * r.share.b * (235 / 365) * 1.06;
    expect(r.own.b).toBeCloseTo(own, 0);
    expect(r.flow).toBeCloseTo(own - total * r.share.a * (130 / 365), 0);
    expect(at(200, 2027).flow).toBe(at(200, 2026).flow);
  });

  it("never goes over the basic amount after the raise", () => {
    const r = at(255, 2027, { a: { gross: 400 }, b: { gross: 9000 } });
    expect(r.capped).toBeGreaterThan(0);
    expect(r.flow).toBeCloseTo(r.basic * r.share.b, 2);
  });

  it("sets the minimum at 75% of the poverty line, 100% in 2027 (§ 505(a)(3.3a), (3.3b))", () => {
    const low = (gross: number, rules: IlInputs["rules"], b: IlParent = {}, children = 2) =>
      at(365, rules, { b: { gross, ...b }, children });
    expect([low(997.5, 2026).support, low(998, 2026).minimum]).toEqual([80, false]);
    expect([low(1330, 2027).support, low(1331, 2027).minimum]).toEqual([80, false]);
    expect(low(900, 2027, {}, 5).support).toBe(120);
    expect(low(900, 2027, { otherChildren: 2 }, 2).support).toBe(60);
    expect(low(0, 2027).support).toBe(0);
  });

  it("goes on past the state's gross table, and says so", () => {
    expect(ilNet(30024, true)).toBe(19603);
    expect(ilNet(32025, true)).toBeCloseTo(19603 + (19603 - 18449), 2);
    expect(at(365, 2027, { b: { gross: 32000 } }).aboveGross).toBe(true);
  });
});
