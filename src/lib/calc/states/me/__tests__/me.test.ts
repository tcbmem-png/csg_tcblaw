import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { calculateMe, mePerChild, meOtherChildren, ME_RESERVE_ENDS } from "../calc";
import { ME_TABLE } from "../scale";

/**
 * Copied by script from the state's worksheet page (gateway.maine.gov, CSWS) on December 29, 2026,
 * made-up families only. First: children; yearly income of A (primary care) and B; lines 4a (A, B)
 * and 4b (A, B); line 6; weekly insurance, child care, medical; who pays them (1, 2, 4 = B).
 * Second: lines 7a, 7b, 7c, 8a, 8b, 9a, 9b, 9c, 13, 14a, 14b, what B pays, S reserve or P poverty.
 */
const STATE = [
  "1,30000,24000,0,0,0,4000,0,0,0,0,0 30000x20000x50000x60x40x1x64x64x64x0x64x64xS",
  "1,30000,19000,0,0,0,2500,0,40,60,0,0 30000x16500x46500x65x35x1x0x0x100x69x31x31xP",
  "1,30000,19000,0,0,0,0,0,40.5,60,10,7 30000x19000x49000x61x39x1x56x56x166.50x68x99x0xS",
  "2,30000,14000,0,0,0,0,0,40,60,10,0 30000x14000x44000x68x32x2x0x0x110x84x26x26xP",
  "1,5000,17000,0,0,0,0,0,0,0,0,0 5000x17000x22000x23x77x1x24x24x24x0x24x24xS",
  "1,0,30000,0,0,0,0,0,0,0,0,0 0x30000x30000x0x100x1x107x107x107x0x107x107x",
  "2,250000,190000,0,0,0,0,0,0,0,0,0 250000x190000x440000x57x43x2x457x914x914x521x393x393x",
  "3,0,28000,0,0,0,0,0,0,50,0,0 0x28000x28000x0x100x3x59x177x227x0x227x227xS",
  "2,55000,45000,0,0,0,0,0,33.33,75.75,12.5,1 55000x45000x100000x55x45x2x196x392x513.58x283x231x198x",
  "1,2000,40000,0,0,0,0,0,30,0,0,1 2000x40000x42000x5x95x1x145x145x175x9x166x136x",
  "1,50000,30000,0,0,0,0,0,300,0,0,1 50000x30000x80000x62x38x1x235x235x535x332x203x0x",
  "4,75485,19818,0,0,0,0,0,0,207,37,1 75485x19818x95303x79x21x4x17x68x312x193x119x119xS",
  "5,31176,67243,0,0,0,0,0,0,0,0,2 31176x67243x98419x32x68x5x113x565x565x181x384x384x",
  "1,14255,38169,0,0,1753,0,0,50,0,0,0 12502x38169x50671x25x75x1x172x172x222x55x167x167x",
  "1,0,34909,0,0,0,0,0,0,0,0,4 0x34909x34909x0x100x1x122x122x122x0x122x122x",
  "6,0,77784,0,0,0,3830,0,52,0,50,1 0x73954x73954x0x100x6x91x546x648x0x648x596x",
  "6,33184,16113,0,0,0,0,0,77,244,0,3 33184x16113x49297x67x33x6x0x0x321x291x30x0xP",
  "4,73354,27331,0,0,4088,0,0,0,269,0,2 69266x27331x96597x72x28x4x43x172x441x194x247x0xS",
  "5,63996,42626,0,0,0,2399,0,0,0,34,5 63996x40227x104223x61x39x5x116x580x614x375x239x205x",
  "2,30224,29431,0,0,0,2471,0,0,103,0,6 30224x26960x57184x53x47x2x143x286x389x206x183x80x",
  "2,79783,53924,0,0,0,8907,0,0,192,10,5 79783x45017x124800x64x36x2x216x432x634x406x228x218x",
  "1,91333,12014,0,0,0,0,0,0,285,45,0 91333x12014x103347x88x12x1x0x0x330x307x23x23xP",
  "5,16611,61947,0,0,0,0,0,28,0,0,1 16611x61947x78558x21x79x5x103x515x543x114x429x401x",
  "4,0,48065,0,0,518,0,0,0,0,0,4 0x48065x48065x0x100x4x84x336x336x0x336x336x",
  "4,46477,19791,0,0,0,3234,0,0,259,0,6 46477x16557x63034x74x26x4x0x0x259x228x31x0xP",
  "3,38551,11964,0,0,0,1801,0,46,162,0,0 38551x10163x48714x79x21x3x0x0x208x189x19x19xP",
  "2,93367,39825,0,0,0,0,0,16,0,0,6 93367x39825x133192x70x30x2x227x454x470x329x141x141x",
  "3,72993,24316,0,0,0,0,0,65,0,0,6 72993x24316x97309x75x25x3x43x129x194x49x145x145xS",
  "1,81779,10561,0,0,0,0,0,19,233,0,2 81779x10561x92340x89x11x1x0x0x252x232x20x0xP",
  "6,25985,232362,6543,0,2676,0,0,0,0,0,2 16766x232362x249128x7x93x6x171x1026x1026x72x954x954x",
  "5,40757,64777,0,0,5796,8734,0,40,45,0,1 34961x56043x91004x38x62x5x107x535x620x236x384x344x",
  "5,0,45019,0,0,0,0,0,86,0,0,7 0x45019x45019x0x100x5x70x350x436x0x436x350x",
  "6,38130,45519,0,0,0,0,0,52,0,0,1 38130x45519x83649x46x54x6x96x576x628x289x339x287x",
  "4,51175,63887,0,0,0,3082,0,20,198,0,0 51175x60805x111980x46x54x4x134x536x754x347x407x407x",
  "6,57060,22187,0,0,0,2189,0,18,188,0,1 57060x19998x77058x74x26x6x11x66x272x152x120x102xS",
  "1,78077,24712,0,0,0,0,0,10,0,36,0 78077x24712x102789x76x24x1x264x264x310x236x74x74x",
  "4,65677,88455,0,0,0,0,0,37,0,0,6 65677x88455x154132x43x57x4x164x656x693x298x395x395x",
  "1,19873,36295,7150,0,0,0,0,31,274,27,6 12723x36295x49018x26x74x1x168x168x500x130x370x69x",
  "4,0,87792,0,0,0,0,0,0,0,0,5 0x87792x87792x0x100x4x121x484x484x0x484x484x",
  "2,34691,90623,0,0,3993,3500,0,0,0,0,1 30698x87123x117821x26x74x2x208x416x416x108x308x308x",
  "6,78959,30369,0,0,0,0,0,0,0,0,1 78959x30369x109328x72x28x6x36x216x216x0x216x216xS",
  "6,161651,138377,716,0,0,8717,0,6,60,51,0 160935x129660x290595x55x45x6x190x1140x1257x691x566x566x",
  "5,48227,23403,0,0,0,0,0,34,0,0,4 48227x23403x71630x67x33x5x23x115x149x23x126x126xS",
  "3,87493,95303,0,0,6775,0,0,57,0,0,2 80718x95303x176021x46x54x3x210x630x687x316x371x371x",
  "6,81060,64841,4440,0,0,0,0,69,91,0,2 76620x64841x141461x54x46x6x124x744x904x488x416x325x",
  "3,81824,95333,4261,0,0,0,0,46,0,0,6 77563x95333x172896x45x55x3x208x624x670x301x369x369x",
  "2,42492,60848,0,0,0,0,0,0,254,0,5 42492x60848x103340x41x59x2x198x396x650x266x384x384x",
  "3,200251,145199,6946,0,0,0,0,0,108,0,2 193305x145199x338504x57x43x3x321x963x1071x610x461x353x",
  "6,0,9551,0,5341,0,0,0,66,0,0,2 0x4210x4210x0x100x6x0x0x66x58x8x8xP",
  "1,41470,35547,0,5050,0,0,0,19,223,35,2 41470x30497x71967x58x42x1x224x224x501x291x210x0x",
  "1,15408,32313,6798,0,0,0,0,44,0,58,4 8610x32313x40923x21x79x1x141x141x243x51x192x134x",
  "6,74437,82180,2719,0,0,0,0,0,0,0,7 71718x82180x153898x47x53x6x130x780x780x367x413x413x",
  "1,47022,68979,0,0,0,0,0,0,153,0,2 47022x68979x116001x41x59x1x278x278x431x177x254x101x",
  "1,42711,204408,0,0,0,0,0,0,97,46,3 42711x204408x247119x17x83x1x456x456x599x102x497x400x",
  "3,53031,90797,0,0,0,0,0,0,293,0,1 53031x90797x143828x37x63x3x187x561x854x316x538x538x",
  "1,23674,73713,0,0,0,7032,0,0,0,0,0 23674x66681x90355x26x74x1x247x247x247x64x183x183x",
  "6,41233,99837,0,5444,0,0,0,12,183,0,7 41233x94393x135626x30x70x6x120x720x915x274x641x446x",
  "3,44199,61832,0,5083,0,0,0,0,0,35,2 44199x56749x100948x44x56x3x156x468x503x221x282x282x",
  "1,94106,35296,0,0,0,0,0,62,0,0,1 94106x35296x129402x73x27x1x301x301x363x265x98x36x",
];

describe("Maine", () => {
  it("holds the state's table, by fingerprint", () => {
    const text = ME_TABLE.map((r, i) =>
      [i <= 572 ? 16800 + i * 600 : 360000 + (i - 572) * 400, ...r].join("x"),
    ).join("\n");
    expect(ME_TABLE.length).toBe(673);
    expect(createHash("sha256").update(text).digest("hex").slice(0, 16)).toBe("8a8f92e37c723da3");
  });

  it.each(STATE)("matches the state's page: %s", (line) => {
    const [family, result] = line.split(" ");
    const [k, a, b, a4, b4, aS, bS, , hi, cc, md, who] = family.split(",").map(Number);
    const t = result.split("x");
    const r = calculateMe({
      a: {
        gross: a,
        spousalPaid: a4,
        otherSupport: aS,
        health: who & 1 ? 0 : hi,
        childCare: who & 2 ? 0 : cc,
        medical: who & 4 ? 0 : md,
      },
      b: {
        gross: b,
        spousalPaid: b4,
        otherSupport: bS,
        health: who & 1 ? hi : 0,
        childCare: who & 2 ? cc : 0,
        medical: who & 4 ? md : 0,
      },
      children: k,
      care: "a",
    });
    if (r.kind !== "primary") throw new Error("wrong kind");
    expect([r.income.a, r.income.b, r.percent.a, r.percent.b]).toEqual(
      [t[0], t[1], t[3], t[4]].map(Number),
    );
    expect(r.lowered ?? r.normal).toBe(Number(t[10]));
    expect(r.stateTool ?? r.support).toBe(Number(t[11]));
    expect(r.support).toBeLessThanOrEqual(Number(t[11]));
  });

  it("takes the closest row, § 2006(1)", () => {
    expect(mePerChild(16799, 1)).toBe(0);
    expect(mePerChild(66899, 2)).toBe(161);
    expect(mePerChild(66900, 2)).toBe(162);
    expect(mePerChild(900000, 1)).toBe(620);
  });

  it("never lets the low-income reserve raise support, § 2006(5)(C)", () => {
    const r = calculateMe({ a: { gross: 30000 }, b: { gross: 20400 }, children: 1, care: "a" });
    expect(r.support).toBe(69);
    expect(r.stateTool).toBe(72);
    for (let gross = 0; gross < 45000; gross += 700)
      for (const children of [1, 3, 6]) {
        const x = calculateMe({ a: { gross: 40000 }, b: { gross }, children, care: "a" });
        expect(x.owed).toBeLessThanOrEqual(x.normal);
      }
    expect(ME_RESERVE_ENDS.length).toBe(6);
  });

  it("takes a year of table support off for other children, § 2006(5)(A)", () => {
    expect(meOtherChildren({ gross: 48000, otherChildren: 2 })).toBe(125 * 2 * 52);
    const r = calculateMe({
      a: { gross: 30000 },
      b: { gross: 48000, otherChildren: 2 },
      children: 1,
      care: "a",
    });
    expect(r.income.b).toBe(48000 - 13000);
  });

  it("follows the supplemental worksheet for equal care, § 2006(5)(D), (D-1)", () => {
    const r = calculateMe({ a: { gross: 30000 }, b: { gross: 60000 }, children: 2, care: "equal" });
    if (r.kind !== "equal") throw new Error("wrong kind");
    expect(r.payer).toBe("b");
    expect(r.obligation).toBe(Math.min(r.owed, r.mine - r.theirs));
    const same = calculateMe({
      a: { gross: 40000, childCare: 100 },
      b: { gross: 40000 },
      children: 2,
      care: "equal",
    });
    expect([same.payer, same.support]).toEqual(["b", 50]);
  });

  it("offsets the two homes when each has a child, § 2006(5)(E)", () => {
    const r = calculateMe({
      a: { gross: 30000 },
      b: { gross: 60000 },
      children: 3,
      care: "split",
      withA: 2,
    });
    expect(r.payer).toBe("b");
    expect(r.support).toBe(r.owed - r.back);
  });
});
