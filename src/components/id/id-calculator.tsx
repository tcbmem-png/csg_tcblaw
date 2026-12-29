/** Idaho: percentages of both parents' gross income, by band and by custody. */
import { useMemo, useState } from "react";
import { ReviewBanner } from "@/components/review-banner";
import {
  calculateId,
  ID_MINIMUM,
  idOneSchedule,
  type IdIncome,
  type IdParent,
} from "@/lib/calc/states/id/calc";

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

type Residence = "one" | "mixed";
const START = { gross: "", deductions: "", childCare: "", insurance: "", otherChildren: 0 };
type Form = typeof START;
type TextKey = "gross" | "deductions" | "childCare" | "insurance";

const toParent = (f: Form): IdParent => ({
  gross: num(f.gross),
  deductions: num(f.deductions),
  childCare: num(f.childCare),
  insurance: num(f.insurance),
  otherChildren: f.otherChildren,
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

function ParentFields({ name, form, set }: { name: string; form: Form; set: (f: Form) => void }) {
  const field = (key: TextKey, label: string, hint?: string) => (
    <label className="block text-sm font-medium">
      {label}
      <input
        inputMode="decimal"
        value={form[key]}
        placeholder="0"
        onChange={(e) => set({ ...form, [key]: e.target.value })}
        className={box}
      />
      {hint && <span className="mt-1 block text-xs font-normal text-muted-foreground">{hint}</span>}
    </label>
  );
  return (
    <fieldset className="border-t border-rule pt-5">
      <legend className="pr-3 font-serif text-lg">{name}</legend>
      {field("gross", "Gross monthly income", "Before taxes, from every source.")}
      <details className="mt-4">
        <summary className="cursor-pointer text-sm underline decoration-rule underline-offset-2">
          Other support, other children, shared costs
        </summary>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {field(
            "deductions",
            "Other support this parent pays, monthly",
            "For other children or a former spouse. Alimony in this case counts too.",
          )}
          <Count
            label="This parent's other children at home"
            value={form.otherChildren}
            set={(otherChildren) => set({ ...form, otherChildren })}
          />
          {field("childCare", "Child care this parent pays, monthly", "For work.")}
          {field("insurance", "Children's health insurance this parent pays, monthly")}
        </div>
      </details>
    </fieldset>
  );
}

function incomeLine(name: string, n: IdIncome) {
  const less = [
    n.deductions > 0 ? `${money(n.deductions)} other support` : "",
    n.otherChildren > 0 ? `${money(n.otherChildren)} for other children at home` : "",
  ].filter(Boolean);
  return {
    label: `${name}, Guidelines Income`,
    cite: "Rule 120(e), (f)",
    amount: money(n.net),
    note: less.length ? `${money(n.gross)} gross, less ${less.join(" and ")}.` : undefined,
  };
}

export function IdCalculator() {
  const [a, setA] = useState(START);
  const [b, setB] = useState(START);
  const [residence, setResidence] = useState<Residence>("one");
  const [children, setChildren] = useState(1);
  const [nights, setNights] = useState("365");
  const [mixed, setMixed] = useState({ withA: 1, withB: 1, shared: 0 });

  const custody = useMemo(
    () =>
      residence === "one"
        ? idOneSchedule(children, num(nights))
        : { ...mixed, nightsWithA: Math.min(273, Math.max(92, num(nights))) },
    [residence, children, nights, mixed],
  );
  const r = useMemo(
    () => calculateId({ a: toParent(a), b: toParent(b), ...custody }),
    [a, b, custody],
  );
  const ready = r.combined > 0 && r.children > 0;
  const payer = r.payer === "a" ? "Parent A" : "Parent B";
  const other = r.payer === "a" ? "Parent B" : "Parent A";
  const lines: { label: string; cite: string; amount: string; note?: string }[] = [
    incomeLine("Parent A", r.a),
    incomeLine("Parent B", r.b),
    {
      label: `Schedule amount, ${kids(r.children)}`,
      cite: "Rule 120(i)(1)",
      amount: money(r.schedule),
      note: `On ${money(r.combined)} a month together. Parent A has ${pct(r.shareA)} of it.`,
    },
  ];
  if (r.offset) {
    const cite = custody.shared > 0 ? "Rule 120(i)(4)" : "Rule 120(i)(6)";
    lines.push(
      {
        label: "Parent A's part",
        cite,
        amount: money(r.owedByA),
        note:
          custody.shared > 0
            ? "The schedule amount times 1.5 for shared children, times this parent's share of income, times the other parent's share of the overnights."
            : "Each child's part of the schedule amount, times this parent's share of income, for the children with the other parent. One child in each home counts 1.5 times.",
      },
      { label: "Parent B's part", cite, amount: money(r.owedByB) },
    );
    if (r.capped)
      lines.push({
        label: "The most allowed",
        cite,
        amount: money(r.cap),
        note: `What ${payer} would pay if every child lived with ${other}.`,
      });
  } else if (r.payer)
    lines.push({
      label: `${payer}'s share`,
      cite: "Rule 120(i)(3)",
      amount: money(r.payer === "a" ? r.owedByA : r.owedByB),
    });
  if (r.minimum)
    lines.push({
      label: "Presumed minimum",
      cite: "Rule 120(c)(4)",
      amount: money(r.support),
      note: `At least ${money(ID_MINIMUM)} a child, unless the evidence shows otherwise.`,
    });
  if (Math.abs(r.costsFromA) >= 0.005)
    lines.push({
      label: `Shared costs, ${r.costsFromA > 0 ? "Parent A to Parent B" : "Parent B to Parent A"}`,
      cite: "Rule 120(g)(1), (4)",
      amount: money(Math.abs(r.costsFromA)),
      note: "Child care and insurance by share of income. Not in the total. The court may order it, and parents usually pay each other directly.",
    });

  return (
    <div className="text-ink">
      <ReviewBanner code="ID" />
      <div className="border-b border-rule bg-cream">
        <div className="mx-auto max-w-6xl px-6 py-6">
          <a href="/" className={`${kicker} text-muted-foreground hover:text-primary`}>
            ← All calculators
          </a>
          <p className={`mt-3 ${kicker} text-primary`}>Idaho · I.R.F.L.P. 120</p>
          <h1 className="mt-2 font-serif text-3xl">Idaho child support</h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink/80">
            Idaho takes a percentage of both parents' income together, and splits it by share.{" "}
            <a href="/id/how-it-works" className={link}>
              How it works
            </a>{" "}
            ·{" "}
            <a href="/id/about" className={link}>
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
                onChange={(e) => {
                  setResidence(e.target.value as Residence);
                  setNights(e.target.value === "one" ? "365" : "182.5");
                }}
                className={box}
              >
                <option value="one">Live on one schedule</option>
                <option value="mixed">Different for different children</option>
              </select>
            </label>
            {residence === "one" && (
              <Count label="Children" value={children} set={setChildren} from={1} />
            )}
            {(residence === "one" || mixed.shared > 0) && (
              <label className="text-sm font-medium">
                {residence === "one"
                  ? "Overnights a year with Parent A"
                  : "Shared children's overnights with Parent A"}
                <input
                  inputMode="decimal"
                  value={nights}
                  onChange={(e) => setNights(e.target.value)}
                  className={box}
                />
                <span className="mt-1 block text-xs font-normal text-muted-foreground">
                  Shared custody is 92 to 273.
                </span>
              </label>
            )}
          </div>
          {residence === "mixed" && (
            <div className="grid gap-4 sm:grid-cols-3">
              <Count
                label="Mostly with Parent A"
                value={mixed.withA}
                set={(withA) => setMixed((m) => ({ ...m, withA }))}
              />
              <Count
                label="Mostly with Parent B"
                value={mixed.withB}
                set={(withB) => setMixed((m) => ({ ...m, withB }))}
              />
              <Count
                label="Shared by both"
                value={mixed.shared}
                set={(shared) => setMixed((m) => ({ ...m, shared }))}
              />
            </div>
          )}
          <ParentFields name="Parent A" form={a} set={setA} />
          <ParentFields name="Parent B" form={b} set={setB} />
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
                  {r.overTop && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      The schedule stops at $440,000 a year together. A court decides anything above
                      this.
                    </p>
                  )}
                </>
              ) : (
                <p className="mt-3 text-sm text-muted-foreground">
                  Enter income to see the calculation.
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
