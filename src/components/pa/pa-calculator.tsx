/** Pennsylvania: one schedule on both parents' net income, a low-income test, and nights. */
import { useMemo, useState } from "react";
import { ReviewBanner } from "@/components/review-banner";
import {
  calculatePa,
  PA_RESERVE,
  PA_SHARED_NIGHTS,
  type PaCustody,
  type PaNet,
  type PaOwed,
  type PaParent,
} from "@/lib/calc/states/pa/calc";
import { TX_TAX } from "@/lib/calc/states/tx/calc";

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

const range = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => from + i);

const START = {
  net: "",
  gross: "",
  selfEmployed: false,
  deductions: "",
  childCare: "",
  insurance: "",
  extra: "",
};
type Form = typeof START;
type TextKey = Exclude<keyof Form, "selfEmployed">;
type Who = "a" | "b";
type Kind = Who | "both" | "split";

/** A typed net income wins. Otherwise it is worked out from gross. */
const toParent = (f: Form): PaParent => ({
  net: f.net.trim() === "" ? undefined : num(f.net),
  gross: num(f.gross),
  selfEmployed: f.selfEmployed,
  deductions: num(f.deductions),
  childCare: num(f.childCare),
  insurance: num(f.insurance),
  extra: num(f.extra),
});

function Count({
  label,
  hint,
  value,
  set,
  from,
  to,
}: {
  label: string;
  hint?: string;
  value: number;
  set: (n: number) => void;
  from: number;
  to: number;
}) {
  return (
    <label className="text-sm font-medium">
      {label}
      <select value={value} onChange={(e) => set(Number(e.target.value))} className={box}>
        {range(from, to).map((n) => (
          <option key={n}>{n}</option>
        ))}
      </select>
      {hint && <span className="mt-1 block text-xs font-normal text-muted-foreground">{hint}</span>}
    </label>
  );
}

function Money({
  label,
  hint,
  value,
  set,
  placeholder = "0",
}: {
  label: string;
  hint?: string;
  placeholder?: string;
  value: string;
  set: (s: string) => void;
}) {
  return (
    <label className="block text-sm font-medium">
      {label}
      <input
        inputMode="decimal"
        value={value}
        placeholder={placeholder}
        onChange={(e) => set(e.target.value)}
        className={box}
      />
      {hint && <span className="mt-1 block text-xs font-normal text-muted-foreground">{hint}</span>}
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
  worked: PaNet;
}) {
  const field = (key: TextKey, label: string, hint?: string, placeholder?: string) => (
    <Money
      label={label}
      hint={hint}
      placeholder={placeholder}
      value={form[key]}
      set={(value) => set({ ...form, [key]: value })}
    />
  );
  return (
    <fieldset className="border-t border-rule pt-5">
      <legend className="pr-3 font-serif text-lg">{name}</legend>
      {field(
        "net",
        "Net monthly income",
        "After taxes, required retirement and required union dues.",
        !worked.known && worked.gross > 0 ? worked.net.toFixed(2) : "0",
      )}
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
          {field("deductions", "Required retirement and union dues, monthly")}
        </div>
      </details>
      <details className="mt-3">
        <summary className="cursor-pointer text-sm underline decoration-rule underline-offset-2">
          Costs this parent pays for the children
        </summary>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {field("childCare", "Child care, monthly", "For work or school, less any tax credit.")}
          {field("insurance", "Health insurance, monthly", "Not what an employer pays.")}
          {field(
            "extra",
            "Other costs, monthly",
            "Medical bills over $250 a year. School, camp and activities a court finds reasonable.",
          )}
        </div>
      </details>
    </fieldset>
  );
}

interface Line {
  label: string;
  cite: string;
  amount: string;
  note?: string;
}

const name = (w: Who) => (w === "a" ? "Parent A" : "Parent B");
const other = (w: Who) => (w === "a" ? "Parent B" : "Parent A");

const netLine = (w: Who, n: PaNet): Line => ({
  label: `${name(w)}, net income`,
  cite: "1910.16-2(c)",
  amount: money(n.net),
  note: n.known
    ? undefined
    : n.gross > 0
      ? `${money(n.gross)} gross, less ${money(n.taxes)} in taxes and ${money(n.deductions)} in deductions. ${TX_TAX.year} federal rates, single, standard deduction, 1% local tax.`
      : undefined,
});

const owedLines = (w: Who, o: PaOwed, own: number): Line[] => {
  const lines: Line[] = [
    {
      label: `${name(w)}'s share, ${kids(o.children)}`,
      cite: "1910.16-4(a)",
      amount: money(o.formula),
      note:
        `${own}% of the ${money(o.schedule)} schedule amount.` +
        (o.percent !== own
          ? ` With ${o.shareOfNights}% of the nights, that drops to ${Math.max(0, o.percent)}% (Rule 1910.16-4(c)).`
          : ""),
    },
  ];
  if (o.alone !== null)
    lines.push({
      label: `On ${name(w)}'s income alone`,
      cite: "1910.16-2(e)(1)",
      amount: money(o.alone),
      note: o.underReserve
        ? `This income is at or under the ${money(PA_RESERVE)} reserve. A court looks at what each parent has and spends before ordering anything.`
        : o.alone < o.formula
          ? "A low income uses the smaller amount. The state's online estimator skips this step."
          : "A low income uses the smaller of the two.",
    });
  return lines;
};

export function PaCalculator() {
  const [a, setA] = useState(START);
  const [b, setB] = useState(START);
  const [children, setChildren] = useState(1);
  const [kind, setKind] = useState<Kind>("a");
  const [nights, setNights] = useState("182.5");
  const [withA, setWithA] = useState(1);

  const r = useMemo(() => {
    const custody: PaCustody =
      kind === "split"
        ? { kind, withA }
        : { kind: "nights", nightsWithA: kind === "both" ? num(nights) : kind === "a" ? 365 : 0 };
    return calculatePa({ a: toParent(a), b: toParent(b), children, custody });
  }, [a, b, children, kind, nights, withA]);

  const ready = r.combined > 0;
  const pickChildren = (n: number) => {
    setChildren(n);
    setWithA(1);
    if (n < 2 && kind === "split") setKind("a");
  };
  const fewer = Math.min(num(nights), 365 - num(nights));
  const underReserve = !!(r.owedByA?.underReserve || r.owedByB?.underReserve);

  const lines: Line[] = [netLine("a", r.a), netLine("b", r.b)];
  if (r.owedByA) lines.push(...owedLines("a", r.owedByA, r.a.percent));
  if (r.owedByB) lines.push(...owedLines("b", r.owedByB, r.b.percent));
  if (r.owedByA && r.owedByB)
    lines.push({ label: "The difference", cite: "1910.16-4(d)(1)", amount: money(r.basic) });
  if (r.beforeEven !== null)
    lines.push({
      label: "Evens out the two incomes",
      cite: "1910.16-4(c)(2)(iv)",
      amount: money(r.basic),
      note: `With equal time, ${money(r.beforeEven)} would leave the other parent with more than half.`,
    });
  if (r.costsOwed)
    lines.push({
      label: `${name(r.costsOwed.from)}'s part of the costs`,
      cite: "1910.16-6",
      amount: money(r.costsOwed.amount),
      note: `The costs come to ${money(r.costs)}, split by share, less what each parent pays.`,
    });

  return (
    <div className="text-ink">
      <ReviewBanner code="PA" />
      <div className="border-b border-rule bg-cream">
        <div className="mx-auto max-w-6xl px-6 py-6">
          <a href="/" className={`${kicker} text-muted-foreground hover:text-primary`}>
            ← All calculators
          </a>
          <p className={`mt-3 ${kicker} text-primary`}>Pennsylvania · Pa.R.Civ.P. 1910.16</p>
          <h1 className="mt-2 font-serif text-3xl">Pennsylvania child support</h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink/80">
            Pennsylvania looks up one amount for both parents' take-home income and splits it by
            share. A low income gets a second look. At 40% of the nights, the share drops.{" "}
            <a href="/pa/how-it-works" className={link}>
              How it works
            </a>{" "}
            ·{" "}
            <a href="/pa/about" className={link}>
              About
            </a>
          </p>
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl gap-8 px-6 py-8 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Count label="Children" from={1} to={10} value={children} set={pickChildren} />
            <label className="text-sm font-medium">
              Where the children live
              <select
                value={kind}
                onChange={(e) => setKind(e.target.value as Kind)}
                className={box}
              >
                <option value="a">With Parent A</option>
                <option value="b">With Parent B</option>
                <option value="both">With both, 40% of the nights or more each</option>
                {children > 1 && <option value="split">Some with each parent</option>}
              </select>
            </label>
            {kind === "both" && (
              <label className="text-sm font-medium">
                Overnights a year with Parent A
                <input
                  inputMode="decimal"
                  value={nights}
                  onChange={(e) => setNights(e.target.value)}
                  className={box}
                />
                <span className="mt-1 block text-xs font-normal text-muted-foreground">
                  {fewer < PA_SHARED_NIGHTS
                    ? `Under ${PA_SHARED_NIGHTS} nights with one parent, the nights do not change the amount.`
                    : "Out of 365. Enter 182.5 for an equal schedule."}
                </span>
              </label>
            )}
            {kind === "split" && (
              <Count
                label="Children living with Parent A"
                from={1}
                to={children - 1}
                value={withA}
                set={setWithA}
              />
            )}
          </div>
          <ParentFields name="Parent A" form={a} set={setA} worked={r.a} />
          <ParentFields name="Parent B" form={b} set={setB} worked={r.b} />
        </div>

        <aside className="lg:sticky lg:top-4 lg:self-start">
          <div className="rounded-lg border border-rule bg-cream p-6">
            <div role="status">
              <p className={`${kicker} text-primary`}>Monthly support</p>
              {!ready ? (
                <p className="mt-3 text-sm text-muted-foreground">
                  Enter income to see the calculation.
                </p>
              ) : (
                <>
                  <p className="mt-2 font-serif text-4xl">
                    {money(r.award)}
                    <span className="text-base text-muted-foreground">/mo</span>
                  </p>
                  <p className="mt-1 text-sm font-medium text-primary">
                    {r.payer
                      ? `${name(r.payer)} pays ${other(r.payer)}`
                      : underReserve
                        ? "A court decides"
                        : "No support owed"}
                  </p>
                  {r.costsOwed && r.basicPayer && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      {money(r.basic)} basic support
                      {r.costsOwed.from === r.basicPayer ? ", plus " : ", less "}
                      {money(r.costsOwed.amount)} for costs.
                    </p>
                  )}
                  {r.overTop && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      Above $30,000 a month together, this is where a court starts. It then weighs
                      what the children reasonably need.
                    </p>
                  )}
                </>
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
