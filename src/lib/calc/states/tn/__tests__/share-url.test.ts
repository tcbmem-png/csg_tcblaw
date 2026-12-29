import { describe, expect, it } from "vitest";
import { defaultInputs } from "@/lib/calc/calc";
import { defaultCaption, encodeShare, readShareUrl, shareUrl } from "../share";

const inputs = { ...defaultInputs(), parentAGrossMonthly: 4100 };
const caption = {
  ...defaultCaption(),
  children: [{ name: "Zoë Example", dob: "05/02/2016", daysWithA: 285, daysWithB: 80 }],
};
const page = "https://childsupport.tcblaw.org/tn";

describe("the Tennessee share link", () => {
  it("keeps every detail after the #, which browsers do not send", () => {
    const url = new URL(shareUrl(page, inputs, caption));
    expect(url.origin + url.pathname + url.search).toBe(page);
    expect(readShareUrl(url.toString())).toEqual({ inputs, caption });
  });
  it("opens an old ?s= link and moves the details out of the query", () => {
    const old = `${page}?ref=x&s=${encodeShare(inputs, caption)}`;
    expect(readShareUrl(old)).toEqual({ inputs, caption });
    expect(new URL(shareUrl(old, inputs, caption)).search).toBe("?ref=x");
  });
  it("ignores an ordinary # and a damaged link", () => {
    expect(readShareUrl(`${page}#top`)).toBeNull();
    expect(readShareUrl(`${page}#s=abc`)).toBeNull();
  });
});
