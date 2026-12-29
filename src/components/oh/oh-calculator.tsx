/** Ohio: yearly incomes on one schedule, checked against the paying parent's own income. */
import { useMemo, useState } from "react";
import { ReviewBanner } from "@/components/review-banner";
import {
  calculateOh,
  OH_CARE,
  OH_MOST_CHILDREN,
  type OhAge,
  type OhCare,
  type OhParent,
} from "@/lib/calc/states/oh/calc";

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

const START = { gross: "", otherChildren: 0, insurance: "", spousalSupport: "" };
type Form = typeof START;
type Amount = Exclude<keyof Form, "otherChildren">;
type Who = "a" | "b";
interface CareForm {
  age: OhAge;
  a: string;
  b: string;
}
const AGES: Record<OhAge, string> = {
  infant: "Under 18 months",
  toddler: "18 months to 2",
  preschool: "3 to 5",
  school: "6 to 12",
};

const toParent = (f: Form): OhParent => ({
  gross: num(f.gross),
  otherChildren: f.otherChildren,
  insurance: num(f.insurance),
  spousalSupport: num(f.spousalSupport),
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
        {field("gross", "Gross yearly income", "Before taxes.")}
        {field("insurance", "The children's health insurance, yearly", "What this parent pays.")}
      </div>
      <details className="mt-4">
        <summary className="cursor-pointer text-sm underline decoration-rule underline-offset-2">
          Other children and spousal support
        </summary>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Count
            label="Other minor children"
            from={0}
            to={4}
            value={form.otherChildren}
            set={(otherChildren) => set({ ...form, otherChildren })}
          />
          {field("spousalSupport", "Court-ordered spousal support paid, yearly")}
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
const other = (w: Who): Who => (w === "a" ? "b" : "a");

export function OhCalculator() {
  const [a, setA] = useState(START);
  const [b, setB] = useState(START);
  const [children, setChildren] = useState(1);
  const [payer, setPayer] = useState<Who>("a");
  const [ninety, setNinety] = useState(false);
  const [derivative, setDerivative] = useState("");
  const [care, setCare] = useState<CareForm[]>([]);
  const [credits, setCredits] = useState("");

  const { r, old } = useMemo(() => {
    const list: OhCare[] = care
      .slice(0, children)
      .map((c) => ({ age: c.age, a: num(c.a), b: num(c.b) }));
    const family = {
      a: toParent(a),
      b: toParent(b),
      children,
      payer,
      ninety,
      derivative: num(derivative),
      care: list,
      credits: credits.trim() ? num(credits) : undefined,
    };
    return { r: calculateOh(family), old: calculateOh({ ...family, oldCredits: true }) };
  }, [a, b, children, payer, ninety, derivative, care, credits]);

  const ready = num(a.gross) + num(b.gross) > 0;
  const parent = name(payer);
  const edit = (i: number, part: Partial<CareForm>) =>
    setCare(care.map((c, k) => (k === i ? { ...c, ...part } : c)));

  const lines: Line[] = [
    {
      label: "Adjusted income together",
      cite: "Worksheet, line 16",
      amount: money(r.combined),
      note: `${parent}'s share is ${r.percent}%.`,
    },
    {
      label: `${parent}'s share of ${money(r.together)} for ${kids(children)}`,
      cite: "Worksheet, line 18c",
      amount: money(r.shareOf),
    },
    {
      label: `The amount on ${parent}'s income alone`,
      cite: "Worksheet, line 18a",
      amount: money(r.alone),
      note: r.ownIncomeSets
        ? "The smaller of the two is used, so this one."
        : "The smaller of the two is used, so the share.",
    },
  ];
  if (r.nights > 0)
    lines.push({
      label: "90 nights or more, 10% off",
      cite: "Worksheet, line 19",
      amount: `−${money(r.nights)}`,
    });
  if (r.derivative > 0)
    lines.push({
      label: `Benefits through ${parent}`,
      cite: "Worksheet, line 20",
      amount: `−${money(r.derivative)}`,
    });
  if (r.allowed > 0)
    lines.push({
      label: "Child care added",
      cite: "Worksheet, line 21",
      amount: money(r.careAdded),
      note: `${money(r.allowed)} counts, less ${money(r.credits)} in tax credits.`,
    });
  lines.push(
    { label: "Child support, a month", cite: "Worksheet, line 24", amount: money(r.monthly) },
    { label: "Cash medical, a month", cite: "Worksheet, line 27", amount: money(r.medical) },
  );

  return (
    <div className="text-ink">
      <ReviewBanner code="OH" />
      <div className="border-b border-rule bg-cream">
        <div className="mx-auto max-w-6xl px-6 py-6">
          <a href="/" className={`${kicker} text-muted-foreground hover:text-primary`}>
            ← All calculators
          </a>
          <p className={`mt-3 ${kicker} text-primary`}>Ohio · R.C. Chapter 3119</p>
          <h1 className="mt-2 font-serif text-3xl">Ohio child support</h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink/80">
            Ohio looks up one amount for both parents' income and splits it by share. It uses the
            amount on the paying parent's income alone when that is smaller.{" "}
            <a href="/oh/how-it-works" className={link}>
              How it works
            </a>{" "}
            ·{" "}
            <a href="/oh/about" className={link}>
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
              from={1}
              to={OH_MOST_CHILDREN}
              value={children}
              set={setChildren}
            />
            <label className="text-sm font-medium">
              Who pays
              <select
                value={payer}
                onChange={(e) => setPayer(e.target.value as Who)}
                className={box}
              >
                <option value="a">Parent A</option>
                <option value="b">Parent B</option>
              </select>
              <span className="mt-1 block text-xs font-normal text-muted-foreground">
                Usually the parent the children live with less.
              </span>
            </label>
            <label className="flex items-start gap-2 text-sm sm:col-span-2">
              <input
                type="checkbox"
                checked={ninety}
                onChange={(e) => setNinety(e.target.checked)}
                className="mt-1"
              />
              A court order gives {parent} 90 nights a year or more
            </label>
          </div>
          <ParentFields name="Parent A" form={a} set={setA} />
          <ParentFields name="Parent B" form={b} set={setB} />
          <details className="border-t border-rule pt-5">
            <summary className="cursor-pointer text-sm underline decoration-rule underline-offset-2">
              Child care and benefits
            </summary>
            <div className="mt-4 space-y-4">
              {care.slice(0, children).map((c, i) => (
                <div key={i} className="grid gap-4 sm:grid-cols-3">
                  <label className="text-sm font-medium">
                    Child {i + 1}, age
                    <select
                      value={c.age}
                      onChange={(e) => edit(i, { age: e.target.value as OhAge })}
                      className={box}
                    >
                      {(Object.keys(AGES) as OhAge[]).map((k) => (
                        <option key={k} value={k}>
                          {AGES[k]}
                        </option>
                      ))}
                    </select>
                    <span className="mt-1 block text-xs font-normal text-muted-foreground">
                      Up to ${OH_CARE[c.age].toLocaleString("en-US")} a year counts.
                    </span>
                  </label>
                  <Money label="Parent A pays, yearly" value={c.a} set={(v) => edit(i, { a: v })} />
                  <Money label="Parent B pays, yearly" value={c.b} set={(v) => edit(i, { b: v })} />
                </div>
              ))}
              {care.length < children && (
                <button
                  type="button"
                  onClick={() => setCare([...care, { age: "preschool", a: "", b: "" }])}
                  className="rounded-md border border-rule px-3 py-2 text-sm hover:border-primary"
                >
                  Add a child in child care
                </button>
              )}
              <div className="grid gap-4 sm:grid-cols-2">
                {care.length > 0 && (
                  <Money
                    label="Child care tax credits, yearly"
                    hint={`Left blank, ${money(r.credits)} under current law. A parent who owes little tax may get less.`}
                    value={credits}
                    set={setCredits}
                  />
                )}
                <Money
                  label={`Benefits the children get through ${parent}, yearly`}
                  hint="Such as Social Security for a parent's disability."
                  value={derivative}
                  set={setDerivative}
                />
              </div>
            </div>
          </details>
        </div>

        <aside className="lg:sticky lg:top-4 lg:self-start">
          <div className="rounded-lg border border-rule bg-cream p-6">
            <div role="status">
              <p className={`${kicker} text-primary`}>Monthly support</p>
              {!ready ? (
                <p className="mt-3 text-sm text-muted-foreground">
                  Enter income to see the calculation.
                </p>
              ) : r.overTop ? (
                <p className="mt-3 text-sm text-muted-foreground">
                  Over $336,000 a year together, the schedule stops. A court decides case by case
                  (R.C. 3119.04).
                </p>
              ) : (
                <>
                  <p className="mt-2 font-serif text-4xl">
                    {money(r.total)}
                    <span className="text-base text-muted-foreground">/month</span>
                  </p>
                  <p className="mt-1 text-sm font-medium text-primary">
                    {r.total > 0 ? `${parent} pays ${name(other(payer))}` : "No support owed"}
                  </p>
                  {old.total !== r.total && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      The state's calculator would show {money(old.total)}. It uses child care
                      credit rates from before 2026.
                    </p>
                  )}
                </>
              )}
            </div>
            {ready && !r.overTop && (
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
