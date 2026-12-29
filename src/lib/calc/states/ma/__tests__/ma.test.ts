import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { calculateMa, maTableA, type MaInputs } from "../calc";

const hash = (t: string) => createHash("sha256").update(t).digest("hex").slice(0, 16);

/** Made-up families, the same list that was run through the court's electronic worksheet. */
function families(n: number): number[][] {
  let s = 20261229;
  const r = () => {
    s = (Math.imul(s, 1103515245) + 12345) & 0x7fffffff;
    return s / 0x7fffffff;
  };
  const R = (a: number, b: number) => a + Math.floor(r() * (b - a + 1));
  const out: number[][] = [];
  for (let i = 0; i < n; i++) {
    const box = R(1, 3);
    let k = R(1, 5);
    if (box === 3 && k === 1) k = 2;
    let ua, ea, ub, eb;
    const over = r() < 0.3 ? R(0, k) : 0;
    if (box === 3) {
      const ka = R(1, k - 1);
      ea = Math.min(over, ka);
      ua = ka - ea;
      eb = Math.min(over - ea, k - ka);
      ub = k - ka - eb;
    } else {
      ea = over;
      ua = k - over;
      eb = box === 1 ? ea : 0;
      ub = box === 1 ? ua : 0;
    }
    const inc = () => {
      const t = r();
      return t < 0.06
        ? 0
        : t < 0.25
          ? R(1, 420)
          : t < 0.75
            ? R(400, 2500)
            : t < 0.95
              ? R(2500, 6000)
              : R(6000, 14000);
    };
    const ga = inc();
    const gb = inc();
    const ss = r() < 0.15 ? R(1, 2) : 0;
    const sa = ss ? R(0, 400) : 0;
    const sb = ss ? R(0, 400) : 0;
    const m = (p: number, a: number, b: number) => (r() < p ? R(a, b) : 0);
    const d = [
      m(0.2, 20, 300),
      m(0.2, 20, 300),
      m(0.4, 10, 250),
      m(0.4, 10, 250),
      m(0.2, 3, 25),
      m(0.2, 3, 25),
    ];
    const c: number[] = [];
    for (let j = 0; j < 5; j++) {
      const a = j < k ? m(0.35, 40, 520) : 0;
      const b = j < k ? m(0.2, 40, 400) : 0;
      c.push(a, b);
    }
    out.push([box, k, ua, ub, ea, eb, ga, gb, ss, sa, sb, ...d, ...c]);
  }
  return out;
}

const inputs = (f: number[]): MaInputs => {
  const [box, , ua, ub, ea, eb, ga, gb, ss, sa, sb, da, db, ha, hb, va, vb, ...c] = f;
  return {
    box: box as 1 | 2 | 3,
    home: "a",
    under18: ua,
    over18: ea,
    under18B: ub,
    over18B: eb,
    benefitFrom: ss === 1 ? "a" : ss === 2 ? "b" : undefined,
    a: {
      gross: ga,
      benefit: sa,
      otherSupport: da,
      health: ha,
      dental: va,
      childCare: c.filter((_, j) => j % 2 === 0),
    },
    b: {
      gross: gb,
      benefit: sb,
      otherSupport: db,
      health: hb,
      dental: vb,
      childCare: c.filter((_, j) => j % 2 === 1),
    },
  };
};

/** Line 7d and whether Parent A is the (R)ecipient or (P)ayor, copied from the court's worksheet. */
const COURT = [
  "807P 632R 15R 390R 262P 662P 74R 340R 960P 825R 1040P 165R 280P 745R 1797R 333R 517R 980P 435R",
  "15R 42R 841R 554P 373R 851P 96R 207R 293R 300P 2226P 0R 1275R 181R 1494R 505P 527R 307P 1308R",
  "82R 1685R 33P 0R 15R 0R 450R 0P 99R 550P 193P 288R 415P 729R 626R 15R 2620R 15R 1227R 572P",
  "1164P 311P 483P 362P 924R 304R 15R 761R 313P 1432R 333R 1225R 472R 617R 406R 191P 0R 205R 163R",
  "820P 359R 15R 413R 691R 4P 1P 1245R 15R 1281R 1189R 268P 765R 513R 326R 472R 641R 104R 851R",
  "1159P 428P 130R 172R 0R 148R 0R 92P 497R 310R 413R 998R 598P 711R 581P 0R 146R 753P 823P 215P",
  "1156R 695R 1183R 430R 15R 18R 70P 138R 153R 448R 379R 370R 948R 15R 1077R 520P 576P 751P 370R",
  "207R 686R 1108R 509R 1080R 65R 950R 1288R 574R 426R 2522R 216R 15R 449R 1032P 173R 448R 593P",
  "318R 1252P 1005P 1080R 15R 23R 314R 2326R 376P 15R 1340P 251P 726P 790R 915R 428R 393P 1579R",
  "597R 776P 741R 788P 1080R 15R 343P 41P 0R 481R 0R 573R 1841R 440R 135R 173P 215R 15R 563R 4P",
  "1087R 364R 1051R 292P 862R 1554R 544R 424P 57R 1512R 340R 495P 229R 1469R 0P 470R 202R 303R",
  "746R 220R 91P 1131P 672R 953R 163R 467P 647P 63R 1347P 163P 823P 180P 1043R 675R 719P 325R 364P",
  "1189P 419R 1141R 641P 657R 1452R 171R 1531P 0R 417P 1195P 239P 214R 411R 565P 1324R 15R 1024P",
  "190R 377P 968P 938R 457P 610P 488P 1254R 15R 646P 817R 73P 975R 358P 15R 1286R 1185P 272P 604P",
  "1384R 866P 64P 420R 107R 154R 382R 305R 500R 1025P 154P 487P 1431R 313R 1600R 196R 489R 591R",
  "15R 379R 909R 569R 0R 344R 779P 2995R 15R 15R 951R 226R 851R 197R 253R 594R 39P",
].join(" ");

describe("Massachusetts (worksheet CJD 304, December 1, 2025)", () => {
  it("matches the court's electronic worksheet for all 300 made-up families", () => {
    const list = families(300);
    expect(hash(JSON.stringify(list))).toBe("75ea03dc01e7c51f");
    expect(hash(COURT)).toBe("ecbe7b9c43cf6a4a");
    const ours = list.map((f) => {
      const r = calculateMa(inputs(f));
      return `${r.support}${r.recipient === "a" ? "R" : "P"}`;
    });
    expect(ours).toEqual(COURT.split(" "));
  });

  it("matches the lines before the total too (3a, 3c, 3e, 6e, 6g, 7b)", () => {
    const lines = families(300).map((f) => {
      const r = calculateMa(inputs(f));
      return [
        r.support,
        r.recipient === "a" ? "Recipient" : "Payor",
        r.available.a,
        r.available.b,
        r.share.a,
        r.oneChild,
        r.settled.a,
        r.settled.b,
        r.net,
        r.before,
        r.rerun ? 1 : 0,
      ].join(",");
    });
    expect(hash(lines.join("\n"))).toBe("86264499582b7d71");
  });

  it("gives the same answer whichever parent the children live with", () => {
    for (const f of families(300).filter((x) => x[0] === 2)) {
      const i = inputs(f);
      const flipped = calculateMa({
        ...i,
        a: i.b,
        b: i.a,
        home: "b",
        benefitFrom: i.benefitFrom && (i.benefitFrom === "a" ? "b" : "a"),
      });
      expect(flipped.support).toBe(calculateMa(i).support);
      expect(flipped.recipient).toBe("b");
    }
  });

  it("reads Table A at its edges", () => {
    expect([0, 301, 302, 391, 392, 1000, 1600, 2400, 3500, 5000, 8654].map(maTableA)).toEqual([
      15, 15, 15, 33, 86, 220, 346, 490, 644, 809, 1174,
    ]);
  });

  it("flags income above $450,000 a year and orders of 40% or more", () => {
    const r = calculateMa({
      a: { gross: 4000 },
      b: { gross: 6000 },
      box: 2,
      home: "a",
      under18: 1,
      over18: 0,
    });
    expect([r.above, r.aboveShare.b, r.hardship]).toEqual([1346, 808, false]);
    const h = calculateMa({
      a: { gross: 300, childCare: [400] },
      b: { gross: 500 },
      box: 2,
      home: "a",
      under18: 2,
      over18: 0,
    });
    expect(h.hardship).toBe(true);
  });
});
