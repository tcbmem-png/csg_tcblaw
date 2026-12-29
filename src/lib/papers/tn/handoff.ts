import type { CalcInputs } from "@/lib/calc/types";
import type { CaseCaption } from "@/lib/calc/share";
import { blankPapers, type Papers } from "./packet";

/** The calculator takes a birth date as typed, MM/DD/YYYY. A date box needs YYYY-MM-DD. */
function isoDate(typed: string): string {
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(typed.trim());
  if (m) return `${m[3]}-${m[1].padStart(2, "0")}-${m[2].padStart(2, "0")}`;
  return /^\d{4}-\d\d-\d\d$/.test(typed) ? typed : "";
}

/**
 * Carries a finished calculation to the papers page. It lives in memory only:
 * names and birth dates never go into the address bar, a cookie or storage,
 * and closing or reloading the tab clears them.
 */
let waiting: Papers | null = null;

export function sendToPapers(calc: CalcInputs, caption: CaseCaption) {
  const p = blankPapers(calc);
  p.parentOne = caption.parentARole === "father" ? "b" : "a";
  p.docket = caption.docketNumber.trim();
  p.children = p.children.map((c, i) => {
    const k = caption.children[i];
    if (!k) return c;
    return { name: k.name, dob: isoDate(k.dob) };
  });
  waiting = p;
}

export function takePapers(): Papers | null {
  return waiting;
}
