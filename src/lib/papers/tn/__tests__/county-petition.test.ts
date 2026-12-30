import { describe, expect, it } from "vitest";
import { ask, asFiled, countyAnswers, countyForm, stateNotice } from "../county-petition";
import { DOCS, docsFor } from "../documents";
import { samplePapers, shelbySample } from "../sample";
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

describe("Shelby, one form for each court", () => {
  const shelby = shelbySample();
  const chancery = { ...shelby, court: "Chancery" as const };
  const juvenile = { ...shelby, court: "Juvenile" as const };
  const build = (q: typeof p) => DOCS[0].build(q).then(pages);
  const paysLess = {
    ...chris,
    orderAmount: 2000,
    reasons: ["my_income" as const],
    countyExtra: { ...shelby.countyExtra, relationship: "Father" },
  };
  it("follows the court on the order", () => {
    expect([shelby, chancery, juvenile].map(countyForm)).toEqual([
      "shelby-circuit",
      "shelby-chancery",
      "shelby-juvenile",
    ]);
    expect(countyForm({ ...shelby, court: "General Sessions" })).toBe(null);
    for (const q of [shelby, chancery, juvenile]) expect(stateNotice(q)).toBe(false);
  });
  it("fills in the Circuit Court's packet and attaches the reasons", async () => {
    const t = await build(shelby);
    expect(t).toHaveLength(10);
    expect(t[0]).toContain("Avery Example05/02/2016");
    expect(t[2]).toContain("$640.00 a month, No. CT-0000-23");
    expect(t[5]).toContain("March");
    expect(t[9]).toContain("Paragraph 7, what changed");
  });
  it("never says the other parent owes support when the filer pays", () => {
    const paid = countyAnswers(shelby);
    expect(paid.tick).toMatchObject({ payeeOrder: true, payerOrder: false });
    const pays = countyAnswers({ ...shelby, ...paysLess });
    expect(pays.tick).toMatchObject({ payeeOrder: false, payerOrder: true, down: true });
    expect(pays.text.payeeOrderCourt).toBe("");
    expect(pays.text.payerBecause).toContain("Petitioner pays support");
    expect(pays.text.aChange).toBe("decrease");
  });
  it("keeps the Chancery caption as it is on the order", async () => {
    const second = { ...chancery, myRole: "Respondent" as const };
    expect(asFiled(second).myRole).toBe("Respondent");
    const a = countyAnswers(second).text;
    expect(a).toMatchObject({
      plaintiff: "Chris Example",
      defendant: "Dana Example",
      petitioner: "Dana Example",
    });
    expect(a.changeOrder).toContain("The order of March 14, 2023 has the Respondent pay $640.00");
    expect((await build(chancery))[0]).toContain("Increase support to the amount");
  });
  it("says Defendant on the Juvenile form and leaves the parent's words alone", async () => {
    const q = { ...juvenile, reasons: ["other" as const], detail: "The Respondent moved." };
    const says = countyAnswers(q).text.represents;
    expect(says).toContain("has the Defendant pay");
    expect(says).toContain("The Respondent moved.");
    expect(await build(juvenile)).toHaveLength(1);
  });
  it("attaches what does not fit, and prints no Social Security number", async () => {
    const four = Array.from({ length: 4 }, (_, i) => ({
      name: `Child ${i} With A Rather Long Name`,
      dob: "2016-05-02",
    }));
    for (const q of [shelby, chancery, juvenile]) {
      const t = (await build({ ...q, children: four, detail: "More happened. ".repeat(30) })).join(
        " ",
      );
      expect(t).toContain("See attached page");
      expect(t).toContain("Child 3 With A Rather Long Name");
      expect(t).not.toMatch(/costs of this cause|\d{3}-\d{2}-\d{4}/);
    }
  });
});
