/** Turns data/need/*.json and cases.csv into src/components/need/need.json.
 *  The scoring rules are here and nowhere else. Run: node scripts/score-need.mjs [--show] */
import fs from "node:fs";

const dir = new URL("../data/need/", import.meta.url);

/** Share of current support paid across the U.S., federal fiscal year 2025. */
const NATIONAL = 65.4;

/** Need, 0 to 10: cases (2), unpaid support (2), the state's own calculator (3), help with the papers (3). */
const cases = (n) => (n >= 250_000 ? 2 : n >= 100_000 ? 1 : 0);
const unpaid = (pct) => (pct < 60 ? 2 : pct < NATIONAL ? 1 : 0);
const TOOL = { none: 3, file: 2, gated: 1, open: 0 };
const HELP = { none_found: 3, packet: 2, guided: 0 };

/** Ease: six parts, 0 to 2 each. A part we do not know is left out and the rest are scaled to 10. */
const EASE = {
  rule: { simple: 2, shares: 1, heavy: 0 },
  check: { open: 2, gated: 1, file: 1, none: 0 },
  form: { official: 2, some: 1, none: 0 },
  who: { agency: 2, officer: 1, judge: 0 },
  hearing: { on_papers: 2, judge_choice: 1, always: 0 },
  cost: { free: 2, under_100: 1, over_100: 0 },
};

const sum = (o) => Object.values(o).reduce((a, b) => a + (b ?? 0), 0);

export function score(s, n, pct) {
  const need = {
    cases: cases(n),
    unpaid: unpaid(pct),
    tool: TOOL[s.tool.v] ?? null,
    help: HELP[s.help.v] ?? null,
  };
  const top = 4 + (need.tool === null ? 0 : 3) + (need.help === null ? 0 : 3);
  const ease = Object.fromEntries(
    Object.entries(EASE).map(([k, m]) => [k, m[(k === "check" ? s.tool : s[k]).v] ?? null]),
  );
  const known = Object.values(ease).filter((v) => v !== null).length;
  const [a, b] = [Math.round((sum(need) / top) * 10), Math.round((sum(ease) / (known * 2)) * 10)];
  // Little left to add; a real gap with a rough road; then a wide gap or a smaller one on an easy road.
  const group = a <= 3 ? "covered" : b < 6 ? "hard" : a >= 6 ? "start" : "next";
  return { need, ease, n: a, e: b, group };
}

const S = Object.fromEntries(
  fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .flatMap((f) => JSON.parse(fs.readFileSync(new URL(f, dir))).states)
    .map((s) => [s.state, s]),
);
const rows = fs
  .readFileSync(new URL("cases.csv", dir), "utf8")
  .trim()
  .split("\n")
  .map((l) => {
    const [state, open, due, paid] = l.split(",");
    const pct = (paid / due) * 100;
    if (!S[state]) throw new Error(`No facts for ${state}`);
    return { ...S[state], cases: +open, paid: +pct.toFixed(1), score: score(S[state], +open, pct) };
  });
const order = { start: 0, next: 1, hard: 2, covered: 3 };
rows.sort(
  (a, b) =>
    order[a.score.group] - order[b.score.group] ||
    b.score.n + b.score.e - a.score.n - a.score.e ||
    b.cases - a.cases,
);
if (process.argv.includes("--show"))
  for (const [i, r] of rows.entries())
    console.log(
      i + 1,
      r.state,
      r.score.group,
      `need ${r.score.n} (${Object.values(r.score.need)})`,
      `ease ${r.score.e} (${Object.values(r.score.ease).map((v) => v ?? "?")})`,
      r.cases,
      r.paid,
    );
fs.mkdirSync(new URL("../src/components/need/", import.meta.url), { recursive: true });
fs.writeFileSync(
  new URL("../src/components/need/need.json", import.meta.url),
  JSON.stringify(rows, null, 1) + "\n",
);
