/** Vermont: gross income to after-tax by the state's table, one expenditure table, split by share. */
import { useMemo, useState } from "react";
import { ReviewBanner } from "@/components/review-banner";
import { calculateVt, type VtParent } from "@/lib/calc/states/vt/calc";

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
  gross: "",
  selfEmployment: "",
  untaxed: "",
  spousalPaid: "",
  otherSupport: "",
  health: "",
  otherChildren: 0,
  costs: "",
};
type Form = typeof START;
type Amount = Exclude<keyof Form, "otherChildren">;

const toParent = (f: Form): VtParent => ({
  gross: num(f.gross),
  selfEmployment: num(f.selfEmployment),
  untaxed: num(f.untaxed),
  spousalPaid: num(f.spousalPaid),
  otherSupport: num(f.otherSupport),
  health: num(f.health),
  costs: num(f.costs),
  otherChildren: f.otherChildren,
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

function ParentFields({ name, form, set }: { name: string; form: Form; set: (f: Form) => void }) {
  const field = (key: Amount, label: string, hint?: string) => (
    <Money
      label={label}
      hint={hint}
      value={form[key]}
      set={(value) => set({ ...form, [key]: value })}
    />
  );
  return (
    <fieldset className="border-t border-rule pt-5">
      <legend className="pr-3 font-serif text-lg">{name}</legend>
      <div className="grid gap-4 sm:grid-cols-2">
        {field("gross", "Gross monthly income", "Before taxes. Leave out self-employment.")}
        {field("health", "Children's health insurance this parent pays", "The children's part.")}
        {field(
          "costs",
          "Child care and unusual costs this parent pays",
          "Child care after subsidies and tax credits, plus unusual medical or school costs.",
        )}
      </div>
      <details className="mt-4">
        <summary className="cursor-pointer text-sm underline decoration-rule underline-offset-2">
          Self-employment, other children and support
        </summary>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {field("selfEmployment", "Self-employment income", "After ordinary costs.")}
          {field("untaxed", "Income that isn't taxed", "Some Social Security or disability.")}
          <Count
            label="Other children this parent supports"
            from={0}
            to={6}
            value={form.otherChildren}
            set={(otherChildren) => set({ ...form, otherChildren })}
          />
          {field("otherSupport", "Child support paid for others", "Already ordered and paid.")}
          {field("spousalPaid", "Spousal support paid", "By court order.")}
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
type Who = "a" | "b";
const name = (w: Who) => (w === "a" ? "Parent A" : "Parent B");
const other = (w: Who): Who => (w === "a" ? "b" : "a");
const pct = (n: number) => `${n.toFixed(1)}%`;
export function VtCalculator() {
  const [a, setA] = useState(START);
  const [b, setB] = useState(START);
  const [children, setChildren] = useState(1);
  const [nights, setNights] = useState("73");
  const [split, setSplit] = useState(false);
  const [withA, setWithA] = useState(1);

  const r = useMemo(
    () =>
      calculateVt({
        a: toParent(a),
        b: toParent(b),
        children,
        percentB: (Math.min(365, num(nights)) / 365) * 100,
        splitA: split ? withA : undefined,
      }),
    [a, b, children, nights, split, withA],
  );
  const ready =
    num(a.gross) +
      num(b.gross) +
      num(a.selfEmployment) +
      num(b.selfEmployment) +
      num(a.untaxed) +
      num(b.untaxed) >
    0;
  const me = r.payer;
  const who = name(me);

  const to = r.payee;
  const lines: Line[] = [
    {
      label: "Both parents' available income",
      cite: "Line 5",
      amount: money(r.combined),
      note: `Parent A ${money(r.lines.a.available)} (${pct(r.share.a * 100)}), Parent B ${money(r.lines.b.available)} (${pct(r.share.b * 100)}).`,
    },
    {
      label: r.kind === "split" ? `Table amount for the children with ${name(to)}` : "Table amount",
      cite: "Line 7",
      amount: money(r.table),
      note: r.high
        ? "The table stops here. The court decides above it."
        : r.below
          ? "The table starts at $625 together."
          : undefined,
    },
    {
      label: `${name(r.minor)}'s share`,
      cite: r.kind === "shared" ? "Line 11" : "Line 9",
      amount: money(r.before),
      note:
        r.kind === "shared"
          ? "Of the table amount plus half, for two homes, and any costs."
          : r.total > r.table
            ? "Of the table amount and any costs."
            : undefined,
    },
  ];
  if (r.kind === "shared") {
    lines.push({
      label: `Credit for ${name(r.minor)}'s nights`,
      cite: "Line 13",
      amount: `-${money(r.credit - r.partial)}`,
      note: `${pct(r.percent)} of the year.${r.partial > 0 ? " Part is taken back under 30%." : ""}`,
    });
    if (r.cap !== undefined)
      lines.push({
        label: "Limit: the share without shared custody steps",
        cite: "§ 657(c)",
        amount: money(r.cap),
        note: `The state's calculator leaves this out and would show ${money(Math.max(0, Math.min(r.raw, r.left)))}.`,
      });
  }
  if (r.kind === "shared" && r.raw < 0)
    lines.push({
      label: `${name(r.minor)}'s credit and costs come to more`,
      cite: "Line 15",
      amount: money(-r.raw),
      note: `So ${who} pays. The state's form sets at least $50.`,
    });
  if (r.back > 0)
    lines.push({
      label: `Less ${name(to)}'s share, the other way`,
      cite: "§ 657(e)",
      amount: `-${money(r.back)}`,
    });
  if (r.left < (me === r.minor ? r.owed : -r.raw))
    lines.push({
      label: `What ${name(me)} has above the $1,596 reserve`,
      cite: "§ 656(c)",
      amount: money(Math.max(0, r.left)),
    });

  return (
    <div className="text-ink">
      <ReviewBanner code="VT" />
      <div className="border-b border-rule bg-cream">
        <div className="mx-auto max-w-6xl px-6 py-6">
          <a href="/" className={`${kicker} text-muted-foreground hover:text-primary`}>
            ← All calculators
          </a>
          <p className={`mt-3 ${kicker} text-primary`}>Vermont · 15 V.S.A. § 654</p>
          <h1 className="mt-2 font-serif text-3xl">Vermont child support</h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink/80">
            Vermont uses its own table to turn gross income into after-tax income, then splits one
            amount for the children by share.{" "}
            <a href="/vt/how-it-works" className={link}>
              How it works
            </a>{" "}
            ·{" "}
            <a href="/vt/about" className={link}>
              About
            </a>
          </p>
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl gap-8 px-6 py-8 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Count
              label="Children"
              from={split ? 2 : 1}
              to={6}
              value={children}
              set={(n) => {
                setChildren(n);
                setWithA(Math.max(1, Math.min(withA, n - 1)));
              }}
            />
            {split ? (
              <Count
                label="How many live with Parent A"
                from={1}
                to={children - 1}
                value={withA}
                set={setWithA}
              />
            ) : (
              <Money
                label="Nights a year with Parent B"
                hint="Sharing starts at 92 nights, and counts in full from 110."
                value={nights}
                set={setNights}
              />
            )}
            <label className="flex items-start gap-3 text-sm font-medium sm:col-span-2">
              <input
                type="checkbox"
                checked={split}
                onChange={(e) => {
                  setSplit(e.target.checked);
                  if (e.target.checked && children < 2) setChildren(2);
                }}
                className="mt-1"
              />
              Some children live with each parent
            </label>
          </div>
          <ParentFields name="Parent A" form={a} set={setA} />
          <ParentFields name="Parent B" form={b} set={setB} />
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
                    {money(r.support)}
                    <span className="text-base text-muted-foreground">/month</span>
                  </p>
                  <p className="mt-1 text-sm font-medium text-primary">
                    {r.support > 0 ? `${who} pays ${name(other(me))}` : "No support owed"}
                  </p>
                  {r.low && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      {name(me)} has less than $50 left above the reserve. The court sets a nominal
                      amount (§ 656(b)). The state&apos;s form recommends $50.
                    </p>
                  )}
                  {r.high && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      Income is above the state&apos;s table. The court decides from here (§
                      656(d)).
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
