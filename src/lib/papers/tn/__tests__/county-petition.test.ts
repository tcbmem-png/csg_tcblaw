import { describe, expect, it } from "vitest";
import { ask, asFiled, countyAnswers, countyForm } from "../county-petition";
import { samplePapers } from "../sample";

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
