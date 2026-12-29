/** Hawaii: Melson formula on the 2024 guidelines, with equal, extensive and split time. */
import { useMemo, useState } from "react";
import { ReviewBanner } from "@/components/review-banner";
import { calculateHi, hiSheet, type HiInputs, type HiParent } from "@/lib/calc/states/hi/calc";

const box =
  "mt-1 block w-full rounded border border-rule bg-background px-3 py-2 text-sm text-ink outline-none focus:border-primary";
const link = "underline decoration-rule underline-offset-2 hover:text-primary";
const kicker = "font-mono text-[10px] uppercase tracking-widest";
const num = (s: string) => {
  const n = Number(s.replace(/[^0-9.]/g, ""));
  return Number.isFinite(n) ? n : 0;
};
const money = (n: number) => "$" + n.toLocaleString("en-US", { maximumFractionDigits: 0 });

const kids = (n: number) => `${n} ${n === 1 ? "child" : "children"}`;

const range = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => from + i);

const START = {
  gross: "",
  childCare: "",
  health: "",
  selfEmployment: "",
  untaxed: "",
  spousalPaid: "",
};
type Form = typeof START;
type Amount = keyof Form;

const toParent = (f: Form): HiParent => ({
  gross: num(f.gross),
  childCare: num(f.childCare),
  health: num(f.health),
  selfEmployment: num(f.selfEmployment),
  untaxed: num(f.untaxed),
  spousalPaid: num(f.spousalPaid),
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
        {field(
          "gross",
          "Gross monthly income",
          "Before taxes. Weekly pay times 52, divided by 12.",
        )}
        {field("childCare", "Child care this parent pays", "For work or job training.")}
        {field("health", "Children's health insurance this parent pays", "The children's part.")}
      </div>
      <details className="mt-4">
        <summary className="cursor-pointer text-sm underline decoration-rule underline-offset-2">
          Self-employment, untaxed income and spousal support
        </summary>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {field("selfEmployment", "Self-employment income", "After ordinary business costs.")}
          {field(
            "untaxed",
            "Income that isn't taxed",
            "Such as VA disability or housing allowance.",
          )}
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
export function HiCalculator() {
  const [a, setA] = useState(START);
  const [b, setB] = useState(START);
  const [children, setChildren] = useState(1);
  const [nights, setNights] = useState("80");
  const [split, setSplit] = useState(false);
  const [withA, setWithA] = useState(1);

  const { r, sheet } = useMemo(() => {
    const inputs: HiInputs = {
      a: toParent(a),
      b: toParent(b),
      children,
      nightsB: num(nights),
      splitA: split ? withA : undefined,
    };
    return { r: calculateHi(inputs), sheet: hiSheet(inputs) };
  }, [a, b, children, nights, split, withA]);
  const ready = r.gross.a + r.gross.b > 0;
  const me = r.payer;
  const who = name(me);

  const to = r.payee;
  const low = r.kind === "extensive" ? r.fewer : me;
  const lines: Line[] = [
    {
      label: "Both parents' net income",
      cite: "Line 2",
      amount: money(r.combined),
      note: `After taxes and $1,693 each to live on. Parent A ${money(r.net.a)} (${r.percent.a}%), Parent B ${money(r.net.b)} (${r.percent.b}%).`,
    },
    {
      label: "What the children need",
      cite: "Line 7",
      amount: money(r.need),
      note:
        r.costs > 0
          ? `$455 for each child, plus ${money(r.costs)} for child care and insurance.`
          : "$455 for each child.",
    },
    {
      label: "Standard of living adjustment",
      cite: "Line 12",
      amount: money(r.sola),
      note: `${r.solaRate}% of the ${money(r.left)} left.`,
    },
    {
      label: `${name(low)}'s part of ${money(r.total)}`,
      cite: "Line 14",
      amount: money(r.bound[low]),
      note:
        r.bound[low] === r.least
          ? `The minimum, $91 for each child.`
          : r.bound[low] === r.net[low]
            ? "Held to this parent's net income."
            : undefined,
    },
  ];
  if (r.paid[low] > 0)
    lines.push({
      label: `Costs ${name(low)} already pays`,
      cite: "Lines 15, 16",
      amount: `-${money(r.paid[low])}`,
    });
  if (r.kind === "equal")
    lines.push({
      label: `${name(to)}'s amount, the other way`,
      cite: "Line 18",
      amount: money(Math.max(r.least, r.pays[to])),
      note: "Each parent owes half the year, so support is half the gap.",
    });
  if (r.kind === "extensive")
    lines.push(
      {
        label: "If time were equal",
        cite: "Line 24",
        amount: money(r.equal),
        note: r.equalPayer ? `${name(r.equalPayer)} would pay.` : undefined,
      },
      {
        label: `Credit for ${r.nights - 143} overnights over 143`,
        cite: "Line 28",
        amount: `-${money(r.credit)}`,
      },
    );
  if (r.split)
    lines.push(
      {
        label: `${name(me)}, for the children with ${name(to)}`,
        cite: "Line 34",
        amount: money(r.split[me]),
      },
      {
        label: `${name(to)}, for the children with ${name(me)}`,
        cite: "Line 34",
        amount: `-${money(r.split[to])}`,
      },
    );

  return (
    <div className="text-ink">
      <ReviewBanner code="HI" />
      <div className="border-b border-rule bg-cream">
        <div className="mx-auto max-w-6xl px-6 py-6">
          <a href="/" className={`${kicker} text-muted-foreground hover:text-primary`}>
            ← All calculators
          </a>
          <p className={`mt-3 ${kicker} text-primary`}>Hawaii · HRS § 576D-7</p>
          <h1 className="mt-2 font-serif text-3xl">Hawaii child support</h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink/80">
            Hawaii lets each parent keep enough to live on, covers the children&apos;s needs, then
            gives the children part of the income that is left.{" "}
            <a href="/hi/how-it-works" className={link}>
              How it works
            </a>{" "}
            ·{" "}
            <a href="/hi/about" className={link}>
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
              to={8}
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
                label="Overnights a year with Parent B"
                hint="Sharing starts past 143 with each parent."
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
                  {r.under && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      This is after credit for costs {name(me)} already pays. The guidelines call
                      $91 a child the minimum, {money(r.least)} here (§ V.M).
                    </p>
                  )}
                </>
              )}
            </div>
            {ready && sheet && (
              <div className="mt-4 rounded border border-rule bg-background p-3 text-xs text-muted-foreground">
                <p className="text-sm font-medium text-ink">
                  The Judiciary&apos;s Excel worksheet: {money(sheet.support)}
                  {sheet.support > 0 && sheet.payer !== r.payer && `, paid by ${name(sheet.payer)}`}
                </p>
                <details className="mt-1">
                  <summary className="cursor-pointer underline decoration-rule underline-offset-2">
                    Why it differs
                  </summary>
                  <ul className="mt-2 list-disc space-y-1 pl-4">
                    {sheet.self && (
                      <li>
                        Self-employment. It takes off half the self-employment tax, and uses
                        after-tax income for the standard of living step. The guidelines take off
                        all of the tax and use income before tax (§ III.D).
                      </li>
                    )}
                    {sheet.line18 && (
                      <li>
                        Shared time. It leaves out the $91 a child the guidelines set as the least
                        on line 18 (§ II.B.1.a).
                      </li>
                    )}
                    {sheet.high && (
                      <li>
                        High income. It takes off no state tax on pay over $200,000 a year. The
                        guidelines do (§ III.D.1.b).
                      </li>
                    )}
                  </ul>
                </details>
              </div>
            )}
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
