/** Rhode Island: gross monthly income less set deductions, one schedule amount, split by whole percent. */
import { useMemo, useState } from "react";
import { ReviewBanner } from "@/components/review-banner";
import { calculateRi, type RiParent } from "@/lib/calc/states/ri/calc";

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
  health: "",
  childCare: "",
  otherSupport: "",
  otherChildren: 0,
  optional: "",
};
type Form = typeof START;
type Amount = Exclude<keyof Form, "otherChildren">;

const toParent = (f: Form): RiParent => ({
  gross: num(f.gross),
  health: num(f.health),
  childCare: num(f.childCare),
  otherSupport: num(f.otherSupport),
  optional: num(f.optional),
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
        {field("gross", "Gross monthly income", "Before taxes. For weekly pay, times 4.3.")}
        {field("health", "Children's health insurance this parent pays", "The children's part.")}
        {field("childCare", "Child care this parent pays", "So a parent can work.")}
      </div>
      <details className="mt-4">
        <summary className="cursor-pointer text-sm underline decoration-rule underline-offset-2">
          Other children and other deductions
        </summary>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Count
            label="Other children living with this parent"
            from={0}
            to={6}
            value={form.otherChildren}
            set={(otherChildren) => set({ ...form, otherChildren })}
          />
          {field("otherSupport", "Support already ordered for others", "Paid each month.")}
          {field(
            "optional",
            "Optional deductions",
            "Retirement, life insurance, own large medical costs. Up to the court.",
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
type Who = "a" | "b";
const name = (w: Who) => (w === "a" ? "Parent A" : "Parent B");
const other = (w: Who): Who => (w === "a" ? "b" : "a");
const pct = (n: number) => `${n.toFixed(1)}%`;
export function RiCalculator() {
  const [a, setA] = useState(START);
  const [b, setB] = useState(START);
  const [children, setChildren] = useState(1);
  const [home, setHome] = useState<"a" | "b" | "shared" | "split">("a");
  const [withA, setWithA] = useState(1);
  const [stateMedical, setStateMedical] = useState(false);

  const r = useMemo(
    () => calculateRi({ a: toParent(a), b: toParent(b), home, children, withA, stateMedical }),
    [a, b, home, children, withA, stateMedical],
  );
  const ready = num(a.gross) + num(b.gross) > 0;
  const me = r.payer;
  const who = name(me);

  const to = r.payee;
  const lines: Line[] = [
    {
      label: "Both parents' adjusted income",
      cite: "Line 4",
      amount: money(r.combined),
      note: `Parent A ${money(r.adjusted.a)} (${pct(r.share.a)}), Parent B ${money(r.adjusted.b)} (${pct(r.share.b)}).`,
    },
    {
      label: r.split ? `Schedule amount for the children with ${name(to)}` : "Schedule amount",
      cite: "Line 6",
      amount: money(r.basic[to]),
      note: r.high
        ? "The schedule stops at $40,000. The last row is scaled up."
        : r.below
          ? "The schedule starts at $1,350. This is its first row."
          : r.shaded
            ? "From the low-income part of the schedule."
            : undefined,
    },
    { label: `${name(me)}'s share`, cite: "Line 9", amount: money(r.owedBasic[me]) },
  ];
  if (r.owedCare[me] > 0)
    lines.push({
      label: `${name(me)}'s share of child care`,
      cite: "Line 7",
      amount: money(r.owedCare[me]),
      note: `${money(r.care[to])} a month after the federal credit.`,
    });
  if (r.owed[to] > 0)
    lines.push({
      label: `Less ${name(to)}'s share, the other way`,
      cite: r.split ? "Ex. 7" : r.shared ? "Ex. 8" : "Line 9",
      amount: money(r.owed[to]),
    });
  if (r.cashMedical > 0)
    lines.push({
      label: "Cash medical",
      cite: "Line 12",
      amount: money(r.cashMedical),
      note: "5% of gross income, up to the cost. The court may order it.",
    });

  return (
    <div className="text-ink">
      <ReviewBanner code="RI" />
      <div className="border-b border-rule bg-cream">
        <div className="mx-auto max-w-6xl px-6 py-6">
          <a href="/" className={`${kicker} text-muted-foreground hover:text-primary`}>
            ← All calculators
          </a>
          <p className={`mt-3 ${kicker} text-primary`}>
            Rhode Island · Administrative Order 2023-02
          </p>
          <h1 className="mt-2 font-serif text-3xl">Rhode Island child support</h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink/80">
            Rhode Island starts from gross income, takes off a few set costs, and splits one amount
            by share.{" "}
            <a href="/ri/how-it-works" className={link}>
              How it works
            </a>{" "}
            ·{" "}
            <a href="/ri/about" className={link}>
              About
            </a>
          </p>
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl gap-8 px-6 py-8 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-medium sm:col-span-2">
              Where the children live
              <select
                value={home}
                onChange={(e) => {
                  const to = e.target.value as typeof home;
                  setHome(to);
                  if (to === "split" && children < 2) setChildren(2);
                }}
                className={box}
              >
                <option value="a">Mostly with Parent A</option>
                <option value="b">Mostly with Parent B</option>
                <option value="shared">At least 49% of the time with each</option>
                <option value="split">Some with each parent</option>
              </select>
            </label>
            <Count
              label="Children"
              from={home === "split" ? 2 : 1}
              to={6}
              value={children}
              set={(n) => {
                setChildren(n);
                setWithA(Math.max(1, Math.min(withA, n - 1)));
              }}
            />
            {home === "split" && (
              <Count
                label="How many live with Parent A"
                from={1}
                to={children - 1}
                value={withA}
                set={setWithA}
              />
            )}
          </div>
          <ParentFields name="Parent A" form={a} set={setA} />
          <ParentFields name="Parent B" form={b} set={setB} />
          {(home === "a" || home === "b") && (
            <label className="flex items-start gap-3 border-t border-line pt-6 text-sm font-medium">
              <input
                type="checkbox"
                checked={stateMedical}
                onChange={(e) => setStateMedical(e.target.checked)}
                className="mt-1"
              />
              The children have state medical coverage
            </label>
          )}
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
                  <p className="mt-2 text-xs text-muted-foreground">
                    About {money(r.weeklyTotal)} a week, the way Rhode Island usually orders it
                    {r.weeklyMedical > 0 &&
                      ` (${money(r.weekly)} and ${money(r.weeklyMedical)} medical)`}
                    .
                  </p>
                  {r.shared && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      For equal time, the smaller share comes off the larger.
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
