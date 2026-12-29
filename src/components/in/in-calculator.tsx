/** Indiana: weekly incomes on one schedule, child care and insurance, and a credit for nights. */
import { useMemo, useState } from "react";
import { ReviewBanner } from "@/components/review-banner";
import { calculateIn, IN_MOST_NIGHTS, IN_TOP, type InParent } from "@/lib/calc/states/in/calc";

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
  laterChildren: 0,
  priorOrders: "",
  priorDuty: "",
  maintenance: "",
  childCare: "",
  insurance: "",
};
type Form = typeof START;
type Amount = Exclude<keyof Form, "laterChildren">;
type Who = "a" | "b";

const toParent = (f: Form): InParent => ({
  gross: num(f.gross),
  laterChildren: f.laterChildren,
  priorOrders: num(f.priorOrders),
  priorDuty: num(f.priorDuty),
  maintenance: num(f.maintenance),
  childCare: num(f.childCare),
  insurance: num(f.insurance),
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
        {field("gross", "Gross weekly income", "Before taxes. A year's pay divided by 52.")}
        {field("childCare", "Work-related child care, weekly", "What this parent pays.")}
        {field("insurance", "The children's health insurance, weekly", "The children's part only.")}
      </div>
      <details className="mt-4">
        <summary className="cursor-pointer text-sm underline decoration-rule underline-offset-2">
          Other children and maintenance
        </summary>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Count
            label="Children born or adopted later"
            from={0}
            to={8}
            value={form.laterChildren}
            set={(laterChildren) => set({ ...form, laterChildren })}
          />
          {field("priorOrders", "Court-ordered support for earlier children, weekly")}
          {field(
            "priorDuty",
            "Support of earlier children without an order, weekly",
            "What is actually paid or spent.",
          )}
          {field("maintenance", "Court-ordered maintenance paid, weekly")}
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
const percent = (n: number) => `${Number((n * 100).toFixed(1))}%`;

export function InCalculator() {
  const [a, setA] = useState(START);
  const [b, setB] = useState(START);
  const [children, setChildren] = useState(1);
  const [home, setHome] = useState<Who>("b");
  const [equal, setEqual] = useState(false);
  const [nights, setNights] = useState("98");

  const list = nights
    .split(/[\s,]+/)
    .filter(Boolean)
    .map(num);
  const badNights = !equal && list.some((n) => n > IN_MOST_NIGHTS);
  const badCount = !equal && list.length > 1 && list.length !== children;
  const r = useMemo(() => {
    const each = nights
      .split(/[\s,]+/)
      .filter(Boolean)
      .map(num);
    return calculateIn({
      a: toParent(a),
      b: toParent(b),
      children,
      with: home,
      nights: equal ? 182 : each.length > 1 ? each : (each[0] ?? 0),
    });
  }, [a, b, children, home, equal, nights]);

  const ready = r.combined > 0;
  const parent = name(r.nonCustodial);
  const share = r[r.nonCustodial].share;
  const over = Math.round(r.combined / 10) * 10 > IN_TOP;

  const lines: Line[] = [
    {
      label: "Adjusted income together",
      cite: "Worksheet, line 3",
      amount: money(r.combined),
      note: `Parent A ${percent(r.a.share)}, Parent B ${percent(r.b.share)}. Uninsured health costs split the same way.`,
    },
    {
      label: `Basic support, ${kids(children)}`,
      cite: "Worksheet, line 4",
      amount: money(r.basic),
      note: over ? "Over $9,200 a week, a percentage of the income." : undefined,
    },
  ];
  if (r.costs > 0)
    lines.push({
      label: "Child care and insurance",
      cite: "Worksheet, lines 4A and 4B",
      amount: money(r.costs),
    });
  lines.push({
    label: `${parent}'s share`,
    cite: "Worksheet, line 6",
    amount: money(r.owed),
    note: `${percent(share)} of the total.`,
  });
  if (r.paid > 0)
    lines.push({
      label: `${parent} already pays`,
      cite: "Worksheet, line 7",
      amount: `−${money(r.paid)}`,
    });
  if (r.credit > 0)
    lines.push({
      label: `${parent}'s credit for nights`,
      cite: "Guideline 6",
      amount: `−${money(r.credit)}`,
    });

  return (
    <div className="text-ink">
      <ReviewBanner code="IN" />
      <div className="border-b border-rule bg-cream">
        <div className="mx-auto max-w-6xl px-6 py-6">
          <a href="/" className={`${kicker} text-muted-foreground hover:text-primary`}>
            ← All calculators
          </a>
          <p className={`mt-3 ${kicker} text-primary`}>Indiana · Child Support Guidelines</p>
          <h1 className="mt-2 font-serif text-3xl">Indiana child support</h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink/80">
            Indiana looks up one weekly amount for both parents' income and splits it by share.
            Nights with the paying parent lower it, from 52 a year.{" "}
            <a href="/in/how-it-works" className={link}>
              How it works
            </a>{" "}
            ·{" "}
            <a href="/in/about" className={link}>
              About
            </a>
          </p>
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl gap-8 px-6 py-8 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Count label="Children" from={1} to={8} value={children} set={setChildren} />
            <label className="text-sm font-medium">
              Where the children live
              <select
                value={equal ? "equal" : home}
                onChange={(e) => {
                  setEqual(e.target.value === "equal");
                  if (e.target.value !== "equal") setHome(e.target.value as Who);
                }}
                className={box}
              >
                <option value="a">Mostly with Parent A</option>
                <option value="b">Mostly with Parent B</option>
                <option value="equal">Equal, 181 to 183 nights each</option>
              </select>
            </label>
            {equal ? (
              <label className="text-sm font-medium">
                Who pays for clothes, school and routine health costs
                <select
                  value={home}
                  onChange={(e) => setHome(e.target.value as Who)}
                  className={box}
                >
                  <option value="a">Parent A</option>
                  <option value="b">Parent B</option>
                </select>
                <span className="mt-1 block text-xs font-normal text-muted-foreground">
                  A court picks one parent. The other gets the credit for nights.
                </span>
              </label>
            ) : (
              <label className="text-sm font-medium">
                Nights a year with {name(other(home))}
                <input
                  inputMode="text"
                  value={nights}
                  onChange={(e) => setNights(e.target.value)}
                  className={box}
                />
                <span className="mt-1 block text-xs font-normal text-muted-foreground">
                  {badNights
                    ? `${IN_MOST_NIGHTS} at most. With more, choose the other parent above.`
                    : badCount
                      ? "One number, or one for each child."
                      : "Indiana's usual schedule is 96 to 100. If each child is different, put a comma between them."}
                </span>
              </label>
            )}
          </div>
          <ParentFields name="Parent A" form={a} set={setA} />
          <ParentFields name="Parent B" form={b} set={setB} />
        </div>

        <aside className="lg:sticky lg:top-4 lg:self-start">
          <div className="rounded-lg border border-rule bg-cream p-6">
            <div role="status">
              <p className={`${kicker} text-primary`}>Weekly support</p>
              {!ready ? (
                <p className="mt-3 text-sm text-muted-foreground">
                  Enter income to see the calculation.
                </p>
              ) : badNights || badCount ? (
                <p className="mt-3 text-sm text-muted-foreground">Check the nights.</p>
              ) : r.underFloor ? (
                <p className="mt-3 text-sm text-muted-foreground">
                  Under $100 a week together, Indiana has no table amount. A court decides case by
                  case (Guideline 2).
                </p>
              ) : (
                <>
                  <p className="mt-2 font-serif text-4xl">
                    ${r.award.toLocaleString("en-US")}
                    <span className="text-base text-muted-foreground">/week</span>
                  </p>
                  <p className="mt-1 text-sm font-medium text-primary">
                    {r.payer ? `${name(r.payer)} pays ${name(other(r.payer))}` : "No support owed"}
                  </p>
                  {r.incomeBelowZero && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      One parent's deductions are more than their income. This page counts that as
                      $0. The courts' calculator goes below zero, so its amount can differ.
                    </p>
                  )}
                  {r.payer && r.payer !== r.nonCustodial && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      {parent}'s credits are more than their share, so support runs the other way.
                    </p>
                  )}
                </>
              )}
            </div>
            {ready && !badNights && !badCount && !r.underFloor && (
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
