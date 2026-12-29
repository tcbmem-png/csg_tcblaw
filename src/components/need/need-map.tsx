import { useMemo, useState, type KeyboardEvent, type ReactNode } from "react";
import { STATES } from "@/lib/states";
import raw from "./need.json";
import "./need.css";

type Src = { url: string; title: string; as_of: string; unopened?: boolean };
type Fact = { v: string; note: string; src: Src[] };
type Group = "start" | "next" | "hard" | "covered";
type EaseKey = "rule" | "check" | "form" | "who" | "hearing" | "cost";
type FactKey = "tool" | "rule" | "form" | "who" | "hearing" | "cost";
type Row = Record<FactKey, Fact> & {
  state: string;
  help: Fact & { names: { name: string; what: string; url: string }[] };
  when: { text: string; src: Src[] };
  stuck: { text: string; src: Src[] }[];
  changed: string;
  ask: string[];
  cases: number;
  paid: number;
  score: {
    need: Record<"cases" | "unpaid" | "tool" | "help", number | null>;
    ease: Record<EaseKey, number | null>;
    n: number;
    e: number;
    group: Group;
  };
};
const rows = raw as unknown as Row[];

const FEDERAL =
  "https://acf.gov/sites/default/files/documents/ocse/FY_2025_Preliminary_data_tables.xlsx";

const GROUPS: [Group, string, string][] = [
  ["start", "Start here", "Wide gap, easy road"],
  ["next", "Good next", "Some gap, easy road"],
  ["hard", "Harder road", "A gap, but a slower path"],
  ["covered", "Mostly covered", "Little missing"],
];
const groupName = (g: Group) => GROUPS.find(([k]) => k === g)![1];

const SAY: Record<string, Record<string, string>> = {
  tool: {
    none: "None found",
    file: "A download or worksheet",
    gated: "Asks who you are",
    open: "Free on the web",
  },
  help: { none_found: "None found", packet: "Forms only", guided: "Guided online" },
  rule: {
    simple: "One parent's income",
    shares: "Both incomes, one table",
    heavy: "Taxes come off first",
  },
  check: {
    open: "State tool to test against",
    gated: "Tool behind a sign-in",
    file: "Worksheet to test against",
    none: "Nothing to test against",
  },
  form: { official: "Statewide form", some: "Local or partial", none: "None" },
  who: { agency: "The agency can", officer: "Hearing officer first", judge: "A judge" },
  hearing: {
    on_papers: "Not if both agree",
    judge_choice: "Up to the judge",
    always: "Expected",
  },
  cost: { free: "Free", under_100: "Under $100", over_100: "$100 or more" },
};
const say = (k: string, v: string) => SAY[k][v] ?? "Unknown";

const EASE: [EaseKey, string][] = [
  ["rule", "Math"],
  ["check", "Can we test it"],
  ["form", "Form"],
  ["who", "Who decides"],
  ["hearing", "Hearing"],
  ["cost", "Court fee"],
];

/** The home page grid, plus the District of Columbia. */
const TILES: { code: string; name: string; tile: [number, number]; route?: string }[] = [
  ...STATES.map((s) => ({
    code: s.code,
    name: s.name,
    tile: s.tile,
    route: s.status === "available" ? s.route : undefined,
  })),
  { code: "DC", name: "District of Columbia", tile: [8, 5] as [number, number] },
];
const place = (code: string) => TILES.find((t) => t.code === code)!;

const round = (n: number) =>
  n >= 1e6 ? `${(n / 1e6).toFixed(1)} million` : `${Math.round(n / 1e3)},000`;

function Pips({ got, of }: { got: number | null; of: number }) {
  if (got === null) return <span className="nm-pips nm-q">?</span>;
  return (
    <span className="nm-pips" aria-hidden="true">
      {Array.from({ length: of }, (_, i) => (
        <i key={i} className={i < got ? "on" : ""} />
      ))}
    </span>
  );
}

function Drawer({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="nm-drawer">
      <summary>{title}</summary>
      <div>{children}</div>
    </details>
  );
}

function Out({ url, children }: { url: string; children: ReactNode }) {
  return (
    <a href={url} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}

export function NeedMap() {
  const [only, setOnly] = useState<Group | null>(null);
  const [code, setCode] = useState(rows[0].state);
  const byCode = useMemo(() => Object.fromEntries(rows.map((r) => [r.state, r])), []);
  const shown = rows.filter((r) => !only || r.score.group === only);

  const pick = (c: string) => {
    setCode(c);
    if (only && byCode[c].score.group !== only) setOnly(null);
    if (matchMedia("(max-width: 900px)").matches)
      requestAnimationFrame(() =>
        document.getElementById("need-card")?.scrollIntoView({
          block: "start",
          behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
        }),
      );
  };
  /** Arrow keys walk the tiles in rank order; Tab leaves the map. */
  const step = (e: KeyboardEvent) => {
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    const at = shown.findIndex((r) => r.state === code);
    const to = shown[(at + d + shown.length) % shown.length].state;
    setCode(to);
    document.getElementById(`need-${to}`)?.focus();
  };

  return (
    <div className="nm">
      <h1>Where a free tool helps most</h1>
      <p className="nm-lede">
        Working out child support, and changing an order. All 50 states and DC.
      </p>

      <div className="nm-keys" role="group" aria-label="Show one group">
        {GROUPS.map(([g, t, s]) => (
          <button
            key={g}
            type="button"
            aria-pressed={only === g}
            onClick={() => {
              const on = only === g ? null : g;
              setOnly(on);
              if (on) setCode(rows.find((r) => r.score.group === on)!.state);
            }}
          >
            <span className={`nm-swatch ${g}`} aria-hidden="true" />
            <span>
              <b>{t}</b>
              <small>{s}</small>
            </span>
            <em>{rows.filter((r) => r.score.group === g).length}</em>
          </button>
        ))}
      </div>

      <div className="nm-board">
        <div className="nm-land">
          <div className="nm-grid" role="group" aria-label="Map of states" onKeyDown={step}>
            {TILES.map((t) => {
              const r = byCode[t.code];
              const dim = only && r.score.group !== only;
              return (
                <button
                  key={t.code}
                  id={`need-${t.code}`}
                  type="button"
                  tabIndex={t.code === code ? 0 : -1}
                  aria-pressed={t.code === code}
                  aria-label={`${t.name}. ${groupName(r.score.group)}. Need ${r.score.n}, ease ${r.score.e}.${t.route ? " Calculator live." : ""}`}
                  title={`${t.name}: need ${r.score.n}, ease ${r.score.e}`}
                  className={`nm-tile ${r.score.group}${dim ? " dim" : ""}`}
                  style={{ gridColumn: t.tile[0] + 1, gridRow: t.tile[1] + 1 }}
                  onClick={() => pick(t.code)}
                >
                  {t.code}
                  {t.route && <i className="nm-live" />}
                </button>
              );
            })}
          </div>
          <p className="nm-hint">
            <span className="nm-dot" aria-hidden="true" /> Our calculator is live there. The scores
            do not count it.
          </p>
        </div>
        <Card r={byCode[code]} />
      </div>

      <section className="nm-drawers">
        <Drawer title={only ? `${groupName(only)}, ranked` : "Every state, ranked"}>
          <ol className="nm-ranks">
            {shown.map((r) => (
              <li key={r.state}>
                <button
                  type="button"
                  onClick={() => {
                    pick(r.state);
                    document.getElementById("need-card")?.scrollIntoView({ block: "center" });
                  }}
                >
                  <span className={`nm-swatch ${r.score.group}`} aria-hidden="true" />
                  <span>{place(r.state).name}</span>
                  <small className="nm-wide">{groupName(r.score.group)}</small>
                  <small>Need {r.score.n}</small>
                  <small>Ease {r.score.e}</small>
                </button>
              </li>
            ))}
          </ol>
        </Drawer>
        <Drawer title="How the scores work">
          <p>
            <b>Need, out of 10.</b> Cases, 2. Support that goes unpaid, 2. The state&apos;s own
            calculator, 3. Free help with the papers, 3.
          </p>
          <p>
            <b>Ease, out of 10.</b> Six parts, equal weight: the math, whether we can test it, the
            form, who decides, the hearing, the court fee. An unknown is left out, not guessed.
          </p>
          <p>
            <b>Start here</b> means need of 6 or more and ease of 6 or more. Need of 3 or less is
            mostly covered. We chose the weights. They are a judgment, not a measurement.
          </p>
        </Drawer>
        <Drawer title="What we don't know">
          <ul>
            <li>
              Cases outside the state programs. The federal count covers only parents who use the
              state&apos;s child support agency.
            </li>
            <li>Why support goes unpaid. A wrong amount is one reason of many.</li>
            <li>Fees and hearings in every county. Many facts here rest on one county.</li>
            <li>Whether help exists where we found none. We only searched the web.</li>
          </ul>
        </Drawer>
        <Drawer title="Where this comes from">
          <p>
            Case counts and support paid:{" "}
            <Out url={FEDERAL}>federal child support tables, fiscal year 2025</Out> (preliminary;
            tables P-53, P-83 and P-84). The rest: courts, agencies, statutes and legal aid, read
            December 29, 2026. Each card lists its own. No attorney has checked these pages.
          </p>
        </Drawer>
      </section>
    </div>
  );
}

function Card({ r }: { r: Row }) {
  const { name, route } = place(r.state);
  const s = r.score;
  const facts: [string, Fact][] = [
    ["Calculator", r.tool],
    ["Math", r.rule],
    ["Form", r.form],
    ["Who decides", r.who],
    ["Hearing", r.hearing],
    ["Court fee", r.cost],
  ];
  const seen = new Set<string>();
  const src = [r.tool, r.help, r.rule, r.form, r.who, r.hearing, r.cost, r.when, ...r.stuck]
    .flatMap((f) => f.src)
    .filter((x) => !seen.has(x.url) && seen.add(x.url));
  const need: [string, string, number | null, number][] = [
    ["Cases", round(r.cases), s.need.cases, 2],
    ["Unpaid", `${Math.round(100 - r.paid)}¢ of each $1 due`, s.need.unpaid, 2],
    ["State's tool", say("tool", r.tool.v), s.need.tool, 3],
    ["Papers help", say("help", r.help.v), s.need.help, 3],
  ];
  return (
    <article className="nm-card" id="need-card" aria-live="polite" key={r.state}>
      <h2>{name}</h2>
      <p className="nm-what">
        <span className={`nm-swatch ${s.group}`} aria-hidden="true" />
        {groupName(s.group)}
        {route ? <a href={route}>Open calculator →</a> : <span>No calculator from us yet</span>}
      </p>
      <h3>
        Need<b>{s.n}</b>
      </h3>
      <dl>
        {need.map(([t, v, got, of]) => (
          <div key={t}>
            <dt>{t}</dt>
            <dd>{v}</dd>
            <Pips got={got} of={of} />
          </div>
        ))}
      </dl>
      <h3>
        Ease<b>{s.e}</b>
      </h3>
      <dl>
        {EASE.map(([k, t]) => (
          <div key={k}>
            <dt>{t}</dt>
            <dd>{say(k, k === "check" ? r.tool.v : r[k].v)}</dd>
            <Pips got={s.ease[k]} of={2} />
          </div>
        ))}
      </dl>
      {r.stuck.map((x) => (
        <p className="nm-stuck" key={x.text}>
          {x.text}
        </p>
      ))}
      <Drawer title="Free help with the papers">
        <p>{r.help.note}</p>
        <ul className="nm-tidy">
          {r.help.names.map((h) => (
            <li key={h.name}>
              <Out url={h.url}>{h.name}</Out>
              <small>{h.what}</small>
            </li>
          ))}
        </ul>
      </Drawer>
      <Drawer title={`How it works in ${name}`}>
        <ul className="nm-tidy">
          {facts.map(([t, f]) => (
            <li key={t}>
              <b>{t}</b>
              <small>{f.note}</small>
            </li>
          ))}
          <li>
            <b>When an order can change</b>
            <small>{r.when.text}</small>
          </li>
          {r.changed && (
            <li>
              <b>Changing</b>
              <small>{r.changed}</small>
            </li>
          )}
        </ul>
      </Drawer>
      <Drawer title="Still to ask">
        <ul>
          {r.ask.map((a) => (
            <li key={a}>{a}</li>
          ))}
        </ul>
      </Drawer>
      <Drawer title={`Sources (${src.length})`}>
        <ul className="nm-tidy">
          {src.map((x) => (
            <li key={x.url}>
              <Out url={x.url}>{x.title}</Out>
              <small>
                {x.as_of === "undated" ? "no date given" : x.as_of}
                {x.unopened ? ". Seen in a search, not opened." : ""}
              </small>
            </li>
          ))}
        </ul>
      </Drawer>
    </article>
  );
}
