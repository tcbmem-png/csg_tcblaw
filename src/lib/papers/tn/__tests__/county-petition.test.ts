import { describe, expect, it } from "vitest";
import { ask, asFiled, countyAnswers, countyForm } from "../county-petition";
import { DOCS, docsFor } from "../documents";
import { samplePapers } from "../sample";
import { pages } from "./pdf-text";

const p = samplePapers();
const chris = { me: "b" as const, myName: "Chris Example", theirName: "Dana Example" };

describe("which clerk's petition", () => {
  it("follows the county, the court and who pays", () => {
    expect(countyForm(p)).toBe("davidson");
    expect(countyForm({ ...p, court: "Juvenile" })).toBe(null);
    expect(countyForm({ ...p, county: "Rutherford" })).toBe("rutherford-paid");
    expect(countyForm({ ...p, county: "Rutherford", ...chris })).toBe("rutherford-pays");
  });
  it("calls the parent who files the Petitioner", () => {
    expect(asFiled({ ...p, myRole: "Respondent" }).myRole).toBe("Petitioner");
    expect(asFiled({ ...p, court: "Juvenile", myRole: "Respondent" }).myRole).toBe("Respondent");
  });
});

describe("what it asks for", () => {
  const less = { ...p, ...chris, orderAmount: 2000 };
  it("reads the direction from the order and the new worksheet", () => {
    expect(ask(p)).toBe("increase");
    expect(ask(less)).toBe("decrease");
    expect(ask({ ...p, payer: "a" })).toBe("other");
  });
  it("never swears to being unable to pay unless the parent says so", () => {
    expect(countyAnswers(less).tick).toMatchObject({ decrease: false, other: true });
    const said = { ...less, countyExtra: { ...p.countyExtra, unableToPay: true } };
    expect(countyAnswers(said).tick).toMatchObject({ decrease: true, other: false });
    const payee = { ...said, me: "a" as const };
    expect(countyAnswers(payee).tick).toMatchObject({ decrease: false, other: true });
  });
  it("claims a significant variance only when it is met", () => {
    expect(countyAnswers(p).text.reason).toContain("significant variance");
    const near = {
      ...p,
      county: "Rutherford",
      orderAmount: 1000,
      reasons: ["health_need" as const],
    };
    expect(countyAnswers(near).text.reason).not.toContain("significant variance");
  });
  it("keeps a private address out of every blank", () => {
    const t = JSON.stringify(countyAnswers({ ...p, withholdAddress: true }));
    expect(t).not.toContain("100 Sample Street");
    expect(t).not.toContain("555-0100");
  });
});

describe("the clerk's own pages, filled in", () => {
  const petition = (q: typeof p) => DOCS[0].build(q).then(pages);
  const rutherford = { ...p, county: "Rutherford" };
  it("files Davidson's intake sheet and petition, with the reasons attached", async () => {
    const t = await petition(p);
    expect(t).toHaveLength(5);
    expect(t[1]).toContain("Avery Example05/02/2016");
    expect(t[2]).toContain("CircuitMarch 14, 2023");
    expect(t[4]).toContain("Paragraph 8, what changed");
    expect(docsFor(p).map((d) => d.key)).not.toContain("notice");
  });
  it("uses Rutherford's form for the side that files", async () => {
    const paid = await petition(rutherford);
    expect(paid[1]).toContain("See attached page");
    expect(paid[3]).toContain("Paragraph 11(d)");
    const pays = await petition({
      ...rutherford,
      ...chris,
      orderAmount: 2000,
      reasons: ["my_income"],
    });
    expect(pays).toHaveLength(3);
    expect(pays[1]).toContain("The Petitioner's gross income has changed");
    expect(docsFor(rutherford).map((d) => d.key)).toContain("notice");
  });
  it("puts a fourth child on the attached page", async () => {
    const four = Array.from({ length: 4 }, (_, i) => ({ name: `Child ${i}`, dob: "2016-05-02" }));
    for (const q of [p, rutherford]) {
      const t = await petition({ ...q, children: four });
      expect(t[t.length - 1]).toContain("Child 2, born 05/02/2016");
      expect(t[t.length - 1]).toContain("Child 3, born 05/02/2016");
    }
  });
  it("asks for no costs and prints no Social Security number", async () => {
    for (const q of [p, rutherford]) {
      const t = (await petition(q)).join(" ");
      expect(t).not.toMatch(/costs of this cause|\d{3}-\d{2}-\d{4}/);
    }
  });
});
