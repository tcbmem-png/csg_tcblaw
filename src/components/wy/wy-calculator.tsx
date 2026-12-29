/** Wyoming: a table on both parents' net income, with shared and split time. */
import { useMemo, useState } from "react";
import { ReviewBanner } from "@/components/review-banner";
import { TX_TAX } from "@/lib/calc/states/tx/calc";
import { calculateWy, WY_RESERVE, type WyNet, type WyParent } from "@/lib/calc/states/wy/calc";

const box =
  "mt-1 block w-full rounded border border-rule bg-background px-3 py-2 text-sm text-ink outline-none focus:border-primary";
const link = "underline decoration-rule underline-offset-2 hover:text-primary";
const kicker = "font-mono text-[10px] uppercase tracking-widest";
const num = (s: string) => {
  const n = Number(s.replace(/[^0-9.]/g, ""));
  return Number.isFinite(n) ? n : 0;
};
const money = (n: number) =>
  "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const kids = (n: number) => `${n} ${n === 1 ? "child" : "children"}`;
const COUNTS = Array.from({ length: 11 }, (_, i) => i);

const pct = (n: number) => (n * 100).toFixed(2) + "%";

type Residence = "nights" | "split";
const START = { net: "", gross: "", untaxed: "", deductions: "", selfEmployed: false };
type Form = typeof START;
type TextKey = "net" | "gross" | "untaxed" | "deductions";

/** A typed net income wins. Otherwise it is worked out from gross. */
const toParent = (f: Form): WyParent => ({
  net: f.net.trim() === "" ? undefined : num(f.net),
  gross: num(f.gross),
  selfEmployed: f.selfEmployed,
  untaxed: num(f.untaxed),
  deductions: num(f.deductions),
});

function Count({
  label,
  value,
  set,
  from = 0,
}: {
  label: string;
  value: number;
  set: (n: number) => void;
  from?: number;
}) {
  return (
    <label className="text-sm font-medium">
      {label}
      <select value={value} onChange={(e) => set(Number(e.target.value))} className={box}>
        {COUNTS.slice(from).map((n) => (
          <option key={n}>{n}</option>
        ))}
      </select>
    </label>
  );
}

function ParentFields({
  name,
  form,
  set,
  worked,
}: {
  name: string;
  form: Form;
  set: (f: Form) => void;
  worked: WyNet;
}) {
  const field = (key: TextKey, label: string, hint?: string, placeholder = "0") => (
    <label className="block text-sm font-medium">
      {label}
      <input
        inputMode="decimal"
        value={form[key]}
        placeholder={placeholder}
        onChange={(e) => set({ ...form, [key]: e.target.value })}
        className={box}
      />
      {hint && <span className="mt-1 block text-xs font-normal text-muted-foreground">{hint}</span>}
    </label>
  );
  const computed = !worked.known && worked.gross > 0 ? worked.net.toFixed(2) : "0";
  return (
    <fieldset className="border-t border-rule pt-5">
      <legend className="pr-3 font-serif text-lg">{name}</legend>
      {field("net", "Net monthly income", "After the deductions the statute allows.", computed)}
      <details className="mt-4">
        <summary className="cursor-pointer text-sm underline decoration-rule underline-offset-2">
          Work it out from gross pay
        </summary>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {field(
            "gross",
            form.selfEmployed ? "Monthly self-employment income" : "Gross monthly wages",
            form.net.trim() === "" ? undefined : "Clear the net income box to use this.",
          )}
          <label className="text-sm font-medium">
            Works as
            <select
              value={form.selfEmployed ? "self" : "employee"}
              onChange={(e) => set({ ...form, selfEmployed: e.target.value === "self" })}
              className={box}
            >
              <option value="employee">An employee</option>
              <option value="self">Self-employed</option>
            </select>
          </label>
          {field("untaxed", "Income that is not taxed, monthly")}
          {field(
            "deductions",
            "Other allowed deductions, monthly",
            "Children's health coverage, support paid under other orders, a required pension.",
          )}
        </div>
      </details>
    </fieldset>
  );
}

function netLine(name: string, n: WyNet) {
  return {
    label: `${name}, net income`,
    cite: "§ 20-2-303(a)(iii)",
    amount: money(n.net),
    note: n.known
      ? undefined
      : `${money(n.gross)} gross, less ${money(n.taxes)} federal taxes and ${money(n.deductions)} deductions. ${TX_TAX.year} rates, single, standard deduction.`,
  };
}

export function WyCalculator() {
  const [a, setA] = useState(START);
  const [b, setB] = useState(START);
  const [residence, setResidence] = useState<Residence>("nights");
  const [children, setChildren] = useState(1);
  const [nights, setNights] = useState("365");
  const [split, setSplit] = useState({ withA: 1, withB: 1 });

  const r = useMemo(
    () =>
      calculateWy({
        a: toParent(a),
        b: toParent(b),
        custody:
          residence === "split"
            ? { kind: "split", ...split }
            : { kind: "nights", children, nightsWithA: num(nights) },
      }),
    [a, b, residence, children, nights, split],
  );
  const ready = r.combined > 0 && r.children > 0;
  const payer = r.payer === "a" ? "Parent A" : "Parent B";
  const lines: { label: string; cite: string; amount: string; note?: string }[] = [
    netLine("Parent A", r.a),
    netLine("Parent B", r.b),
    {
      label: `Table amount, ${kids(r.children)}`,
      cite: "§ 20-2-304(a)",
      amount: money(r.table),
      note: `On ${money(r.combined)} together. Parent A has ${pct(r.shareA)} of it.`,
    },
  ];
  if (r.method !== "basic") {
    const cite = r.method === "shared" ? "§ 20-2-304(c)" : "§ 20-2-304(d)";
    lines.push(
      {
        label: "Parent A's part",
        cite,
        amount: money(r.owedByA),
        note:
          r.method === "shared"
            ? "The table amount times 150%, times this parent's share of income, times the other parent's share of the nights."
            : "One child's part of the table amount, times this parent's share of income, times the children with the other parent.",
      },
      { label: "Parent B's part", cite, amount: money(r.owedByB) },
      { label: "Difference", cite, amount: money(r.before) },
    );
  } else if (r.payer)
    lines.push({ label: `${payer}'s share`, cite: "§ 20-2-304(a)", amount: money(r.before) });
  if (r.limited)
    lines.push({
      label: "Self-support reserve",
      cite: "§ 20-2-304(f)",
      amount: money(r.room),
      note: `${payer} keeps ${money(WY_RESERVE)}, the poverty line for one person. Support is what is left.`,
    });

  return (
    <div className="text-ink">
      <ReviewBanner code="WY" />
      <div className="border-b border-rule bg-cream">
        <div className="mx-auto max-w-6xl px-6 py-6">
          <a href="/" className={`${kicker} text-muted-foreground hover:text-primary`}>
            ← All calculators
          </a>
          <p className={`mt-3 ${kicker} text-primary`}>Wyoming · W.S. § 20-2-304</p>
          <h1 className="mt-2 font-serif text-3xl">Wyoming child support</h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink/80">
            Wyoming adds both parents' net income, reads a table, and splits the amount by share.{" "}
            <a href="/wy/how-it-works" className={link}>
              How it works
            </a>{" "}
            ·{" "}
            <a href="/wy/about" className={link}>
              About
            </a>
          </p>
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl gap-8 px-6 py-8 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0 space-y-5">
          <div className="grid gap-4 sm:grid-cols-3">
            <label className="text-sm font-medium">
              The children
              <select
                value={residence}
                onChange={(e) => setResidence(e.target.value as Residence)}
                className={box}
              >
                <option value="nights">Live on one schedule</option>
                <option value="split">Some live with each parent</option>
              </select>
            </label>
            {residence === "nights" ? (
              <>
                <Count label="Children" value={children} set={setChildren} from={1} />
                <label className="text-sm font-medium">
                  Nights a year with Parent A
                  <input
                    inputMode="numeric"
                    value={nights}
                    onChange={(e) => setNights(e.target.value)}
                    className={box}
                  />
                  <span className="mt-1 block text-xs font-normal text-muted-foreground">
                    Shared time is 92 to 273.
                  </span>
                </label>
              </>
            ) : (
              <>
                <Count
                  label="With Parent A"
                  value={split.withA}
                  set={(withA) => setSplit((s) => ({ ...s, withA }))}
                  from={1}
                />
                <Count
                  label="With Parent B"
                  value={split.withB}
                  set={(withB) => setSplit((s) => ({ ...s, withB }))}
                  from={1}
                />
              </>
            )}
          </div>
          <ParentFields name="Parent A" form={a} set={setA} worked={r.a} />
          <ParentFields name="Parent B" form={b} set={setB} worked={r.b} />
        </div>

        <aside className="lg:sticky lg:top-4 lg:self-start">
          <div className="rounded-lg border border-rule bg-cream p-6">
            <div role="status">
              <p className={`${kicker} text-primary`}>Monthly support</p>
              {ready ? (
                <>
                  <p className="mt-2 font-serif text-4xl">
                    {money(r.support)}
                    <span className="text-base text-muted-foreground">/mo</span>
                  </p>
                  <p className="mt-1 text-sm font-medium text-primary">
                    {r.payer === "a" && r.support > 0
                      ? "Parent A pays Parent B"
                      : r.payer === "b" && r.support > 0
                        ? "Parent B pays Parent A"
                        : "No support owed"}
                  </p>
                  {r.basicCap !== null && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      The state's own calculator stops at {money(r.basicCap)}, the amount without
                      shared time. The statute does not say that.
                    </p>
                  )}
                </>
              ) : (
                <p className="mt-3 text-sm text-muted-foreground">
                  Enter both incomes to see the calculation.
                </p>
              )}
            </div>
            {ready && (
              <ol className="mt-4 divide-y divide-rule border-t border-rule text-sm">
                {lines.map((s, i) => (
                  <li key={i} className="py-2.5">
                    <div className="flex justify-between gap-4">
                      <span>{s.label}</span>
                      <span className="whitespace-nowrap font-medium">{s.amount}</span>
                    </div>
                    <p className="font-mono text-[10px] text-muted-foreground">{s.cite}</p>
                    {s.note && <p className="mt-1 text-xs text-muted-foreground">{s.note}</p>}
                  </li>
                ))}
              </ol>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
