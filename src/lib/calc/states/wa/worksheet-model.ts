/**
 * Washington cited-worksheet MODEL — pure transform from the engine output into
 * the per-line worksheet a self-represented parent can read: for every line,
 * the computed number, HOW it was derived, and the governing authority
 * (RCW / WAC / verified case law). This is WA's deliverable — not a calculator
 * clone (the State's own open WSCSS tool is good) but the cited, independently
 * recomputed worksheet the State tool never shows.
 *
 * MATH comes from ./worksheet.ts, which runs the form line by line and matches
 * the State's calculator. This module only words it; it never derives a number.
 *
 * AUTHORITY comes verbatim from ./authority.json (verified 2026-06-16). A line
 * whose authority note carries a "[VERIFY …]" tag is shown as statute only. Per the WA rule,
 * a citation never sits next to a number we haven't independently recomputed.
 */
import authorityData from "./authority.json";
import { WA_SELF_SUPPORT_RESERVE, waWorksheet, type WaWorksheetInputs } from "./worksheet";
import type { Pair, WaLimit } from "./worksheet";

export interface WaAuthorityCase {
  cite: string;
  parenthetical: string;
  pin: string;
  /** "verified" | "cite_confirmed_quote_pending". */
  status: string;
}
export interface WaAuthority {
  line: string;
  label: string;
  rcw: string[];
  wac: string[];
  cases: WaAuthorityCase[];
  note?: string;
}

export interface WaWorksheetLine {
  /** Worksheet line id, e.g. "5", "8 (SSR)". */
  line: string;
  label: string;
  /** Parent-1 / Parent-2 column values (single-value lines use `combined`). */
  col1?: string;
  col2?: string;
  combined?: string;
  /** How the number was computed, in plain words. */
  derivation: string;
  /** Governing authority for this line (verbatim from authority.json). */
  authority: { rcw: string[]; wac: string[]; cases: WaAuthorityCase[]; note?: string };
  /** No published case was confirmed for this line; the statute is the authority. */
  statuteOnly: boolean;
  /** Informational limit (lines 18/19), not part of the transfer total. */
  informational?: boolean;
}

export interface WaWorksheetModel {
  obligor: "parent_a" | "parent_b";
  /** Standard calculation / presumptive transfer (Line 17), whole dollars. */
  transfer: number;
  summary: string;
  lines: WaWorksheetLine[];
}

const AUTH = authorityData as { lines: WaAuthority[] };
const authFor = (line: string): WaAuthority | undefined => AUTH.lines.find((l) => l.line === line);

const money = (n: number): string => `$${Math.round(n).toLocaleString("en-US")}`;
/** Income share as the worksheet shows it: a 3-decimal proportion (e.g. 0.667). */
const share3 = (f: number): string => f.toFixed(3);

/** True when the pack flags the line's authority as statute only. */
const isStatuteOnly = (note?: string): boolean => /\[VERIFY/.test(note ?? "");

function attach(
  line: string,
  base: Omit<WaWorksheetLine, "authority" | "statuteOnly" | "label" | "line">,
): WaWorksheetLine {
  const a = authFor(line);
  return {
    line,
    ...base,
    label: a?.label ?? line,
    authority: { rcw: a?.rcw ?? [], wac: a?.wac ?? [], cases: a?.cases ?? [], note: a?.note },
    statuteOnly: isStatuteOnly(a?.note),
  };
}

const LIMIT_TEXT: Record<WaLimit, string> = {
  "8a": "combined net is under $2,200, so $50 per child (8a)",
  "8b": "net income is under the reserve, so $50 per child (8b)",
  "8c": "net income less the reserve is lower than line 7 (8c)",
};

/** Word the worksheet. Returns null until there is income to work with. */
export function buildWaWorksheetModel(input: WaWorksheetInputs): WaWorksheetModel | null {
  const r = waWorksheet(input);
  if (!r) return null;
  const n = input.numChildren;
  const kids = `${n} ${n === 1 ? "child" : "children"}`;
  const cols = (p: Pair) => ({ col1: money(p[0]), col2: money(p[1]) });
  const limits = ([0, 1] as const)
    .filter((i) => r.limit[i])
    .map((i) => `Parent ${i + 1}: ${LIMIT_TEXT[r.limit[i]!]}.`)
    .join(" ");

  const lines: WaWorksheetLine[] = [
    attach("3", {
      derivation: "Gross monthly income less the deductions RCW 26.19.071(5) allows.",
      ...cols(r.net),
    }),
    attach("4", { derivation: "Line 3, both parents.", combined: money(r.combinedNet) }),
    attach("5", {
      derivation:
        `Economic table, combined net to the nearest $100: ${money(r.perChild)} per child × ${kids} = ${money(r.basic)}.` +
        (r.aboveTable
          ? " Combined net is above $50,000, where the table ends. A court may go higher on written findings."
          : ""),
      combined: money(r.basic),
    }),
    attach("6", {
      derivation: "Line 3 ÷ line 4, to 3 decimals.",
      col1: share3(r.share[0]),
      col2: share3(r.share[1]),
    }),
    attach("7", { derivation: "Line 6 × line 5, to the dollar.", ...cols(r.line7) }),
    attach("8 (SSR)", {
      derivation:
        "180 percent of the 2026 federal poverty guideline for one person. " +
        (limits || "It did not change either amount here."),
      combined: money(WA_SELF_SUPPORT_RESERVE),
    }),
    ...(r.line8d.some((x) => x != null)
      ? [
          attach("8d", {
            derivation:
              "Net income less the reserve, divided by all of that parent's children, times the children in this case, never under $50 per child. The form asks for this figure but its line 9 uses only 7 and 8a to 8c. Whether to apply it is for the court (RCW 26.19.065(2)(c)(ii)).",
            col1: r.line8d[0] == null ? "none" : money(r.line8d[0]),
            col2: r.line8d[1] == null ? "none" : money(r.line8d[1]),
            informational: true,
          }),
        ]
      : []),
    attach("9", {
      derivation: "The lowest of lines 7 and 8a to 8c, never under $50 per child.",
      ...cols(r.line9),
    }),
  ];
  if (r.line13 > 0) {
    lines.push(
      attach("13", {
        derivation: "Health care, day care and special expenses, both parents.",
        combined: money(r.line13),
      }),
      attach("14", { derivation: "Line 6 × line 13, to the dollar.", ...cols(r.line14) }),
      attach("15", { derivation: "Line 9 + line 14.", ...cols(r.line15) }),
      attach("16", {
        derivation: "What each parent already pays directly toward line 13.",
        ...cols(r.line16),
      }),
    );
  }
  lines.push(
    attach("17", {
      derivation:
        (r.line13 > 0 ? "Line 15 less line 16" : "Line 9") +
        `, or $50 per child if that is more.` +
        (r.raisedToMinimum[input.payor] ? " The $50 per child applied here." : "") +
        ` Parent ${input.payor + 1} makes the transfer payment.`,
      ...cols(r.line17),
    }),
    attach("18", {
      derivation:
        "Line 3 × 45 percent. Support for all of a parent's children may not go over this except for good cause. The form shows it and does not apply it." +
        (r.line9[input.payor] > r.line18[input.payor] ? " Line 9 is over it here." : ""),
      ...cols(r.line18),
      informational: true,
    }),
    attach("19", {
      derivation: "Line 9 × 25 percent, the cost limit for required health coverage.",
      ...cols(r.line19),
      informational: true,
    }),
  );
  const [from, to] = input.payor === 0 ? [1, 2] : [2, 1];
  return {
    obligor: input.payor === 0 ? "parent_a" : "parent_b",
    transfer: r.transfer,
    summary: `Parent ${from} pays Parent ${to} ${money(r.transfer)} a month (line 17).`,
    lines,
  };
}
