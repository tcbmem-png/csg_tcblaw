/** North Dakota: a schedule on the paying parent's net income, with offsets. */
import { useMemo, useState } from "react";
import { ReviewBanner } from "@/components/review-banner";
import {
  calculateNd,
  ND_EXTENDED_OVERNIGHTS,
  type NdObligation,
  type NdParent,
} from "@/lib/calc/states/nd/calc";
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
const COUNTS = Array.from({ length: 11 }, (_, i) => i);

type Residence = "a" | "b" | "equal" | "mixed";
const START = {
  income: "",
  other: "",
  untaxed: "",
  insurance: "",
  deductions: "",
  net: "",
  overnights: "",
  selfEmployed: false,
  home: 0,
  order1: 0,
  order2: 0,
};
type Form = typeof START;
type TextKey = "income" | "other" | "untaxed" | "insurance" | "deductions" | "net" | "overnights";

const toParent = (f: Form): NdParent => ({
  income: num(f.income),
  selfEmployed: f.selfEmployed,
  otherIncome: num(f.other),
  untaxedIncome: num(f.untaxed),
  insurance: num(f.insurance),
  otherDeductions: num(f.deductions),
  netOverride: f.net.trim() === "" ? undefined : num(f.net),
  childrenAtHome: f.home,
  otherOrders: [f.order1, f.order2],
  overnights: num(f.overnights),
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
  nights,
}: {
  name: string;
  form: Form;
  set: (f: Form) => void;
  nights: boolean;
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
  return (
    <fieldset className="border-t border-rule pt-5">
      <legend className="pr-3 font-serif text-lg">{name}</legend>
      <div className="grid gap-4 sm:grid-cols-2">
        {field(
          "income",
          form.selfEmployed ? "Monthly self-employment income" : "Gross monthly wages",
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
        {nights &&
          field(
            "overnights",
            "Overnights a year with the children",
            `Under a court order. Counts past ${ND_EXTENDED_OVERNIGHTS}.`,
          )}
      </div>
      <details className="mt-4">
        <summary className="cursor-pointer text-sm underline decoration-rule underline-offset-2">
          Other income, deductions, other children
        </summary>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {field(
            "other",
            "Other taxed income, monthly",
            "Interest, pensions, rent after expenses.",
          )}
          {field("untaxed", "Income that is not taxed, monthly")}
          {field("insurance", "Children's share of health insurance, monthly")}
          {field(
            "deductions",
            "Other allowed deductions, monthly",
            "Required union dues and retirement, children's medical bills, certain work expenses.",
          )}
          <Count
            label="Other children living with this parent"
            value={form.home}
            set={(home) => set({ ...form, home })}
          />
          <Count
            label="Children in another support case"
            value={form.order1}
            set={(order1) => set({ ...form, order1 })}
          />
          <Count
            label="Children in a third support case"
            value={form.order2}
            set={(order2) => set({ ...form, order2 })}
          />
          {field(
            "net",
            "Net monthly income, if already worked out",
            "Replaces the income and deductions above.",
            "Computed",
          )}
        </div>
      </details>
    </fieldset>
  );
}

function linesFor(name: string, o: NdObligation, form: Form) {
  const lines: { label: string; cite: string; amount: string; note?: string }[] = [];
  const known = form.net.trim() !== "";
  const taxes = o.income.federalTax + o.income.stateTax + o.income.payrollTax;
  if (!known) {
    lines.push({
      label: `${name}, gross`,
      cite: "75-02-04.1-01(4)",
      amount: money(o.income.gross),
    });
    lines.push({
      label: "Taxes",
      cite: "75-02-04.1-01(6)(a)-(c)",
      amount: "− " + money(taxes),
      note: `${TX_TAX.year} rates, single, standard deduction. State tax is 11% of federal.`,
    });
    if (o.income.deductions > 0)
      lines.push({
        label: "Other deductions",
        cite: "75-02-04.1-01(6)(d)-(i)",
        amount: "− " + money(o.income.deductions),
      });
  }
  lines.push({
    label: `${name}, net`,
    cite: "75-02-04.1-02(6)",
    amount: money(o.income.net),
    note: known ? "The amount you entered." : undefined,
  });
  lines.push({
    label: `Schedule, ${kids(o.numChildren)}`,
    cite: "75-02-04.1-02(5), 10",
    amount: money(o.schedule),
  });
  if (o.otherFamilies)
    lines.push({
      label: "With other children",
      cite: "75-02-04.1-06.1",
      amount: money(o.before),
      note: `${money(o.otherFamilies.reduction)} for the others leaves ${money(o.otherFamilies.netAfter)}, which gives ${money(o.otherFamilies.second)}. Support is halfway between.`,
    });
  if (o.extended)
    lines.push({
      label: `${num(form.overnights)} overnights`,
      cite: "75-02-04.1-08.1",
      amount: money(o.amount),
      note: "365 minus 0.32 times the overnights, divided by 365.",
    });
  return lines;
}

export function NdCalculator() {
  const [a, setA] = useState(START);
  const [b, setB] = useState(START);
  const [residence, setResidence] = useState<Residence>("a");
  const [children, setChildren] = useState(1);
  const [mixed, setMixed] = useState({ withA: 1, withB: 1, equal: 0 });

  const { withA, withB, equal } =
    residence === "mixed"
      ? mixed
      : {
          withA: residence === "a" ? children : 0,
          withB: residence === "b" ? children : 0,
          equal: residence === "equal" ? children : 0,
        };
  const r = useMemo(
    () => calculateNd({ a: toParent(a), b: toParent(b), withA, withB, equal }),
    [a, b, withA, withB, equal],
  );
  const both = r.a !== null && r.b !== null;
  const ready = (r.a?.income.gross ?? 0) > 0 || (r.b?.income.gross ?? 0) > 0;
  const lines = [
    ...(r.a ? linesFor("Parent A", r.a, a) : []),
    ...(r.b ? linesFor("Parent B", r.b, b) : []),
  ];
  if (both)
    lines.push({
      label: "Difference",
      cite: equal > 0 ? "75-02-04.1-08.2" : "75-02-04.1-03",
      amount: money(Math.abs(r.netFromA)),
    });

  return (
    <div className="text-ink">
      <ReviewBanner code="ND" />
      <div className="border-b border-rule bg-cream">
        <div className="mx-auto max-w-6xl px-6 py-6">
          <a href="/" className={`${kicker} text-muted-foreground hover:text-primary`}>
            ← All calculators
          </a>
          <p className={`mt-3 ${kicker} text-primary`}>North Dakota · Chapter 75-02-04.1</p>
          <h1 className="mt-2 font-serif text-3xl">North Dakota child support</h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink/80">
            North Dakota reads support from a schedule, by the paying parent's net income. When the
            children live equally with both parents, both incomes count.{" "}
            <a href="/nd/how-it-works" className={link}>
              How it works
            </a>{" "}
            ·{" "}
            <a href="/nd/about" className={link}>
              About
            </a>
          </p>
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl gap-8 px-6 py-8 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-medium">
              The children live
              <select
                value={residence}
                onChange={(e) => setResidence(e.target.value as Residence)}
                className={box}
              >
                <option value="a">Mostly with Parent A</option>
                <option value="b">Mostly with Parent B</option>
                <option value="equal">Equally with both, by court order</option>
                <option value="mixed">Different for different children</option>
              </select>
            </label>
            {residence !== "mixed" && (
              <Count label="Children" value={children} set={setChildren} from={1} />
            )}
          </div>
          {residence === "mixed" && (
            <div className="grid gap-4 sm:grid-cols-3">
              <Count
                label="Mostly with Parent A"
                value={mixed.withA}
                set={(n) => setMixed((m) => ({ ...m, withA: n }))}
              />
              <Count
                label="Mostly with Parent B"
                value={mixed.withB}
                set={(n) => setMixed((m) => ({ ...m, withB: n }))}
              />
              <Count
                label="Equally with both"
                value={mixed.equal}
                set={(n) => setMixed((m) => ({ ...m, equal: n }))}
              />
            </div>
          )}
          {r.a && <ParentFields name="Parent A" form={a} set={setA} nights={withB > 0} />}
          {r.b && <ParentFields name="Parent B" form={b} set={setB} nights={withA > 0} />}
        </div>

        <aside className="lg:sticky lg:top-4 lg:self-start">
          <div className="rounded-lg border border-rule bg-cream p-6">
            <div role="status">
              <p className={`${kicker} text-primary`}>Monthly support</p>
              {ready ? (
                <>
                  <p className="mt-2 font-serif text-4xl">
                    {money(Math.abs(r.netFromA))}
                    <span className="text-base text-muted-foreground">/mo</span>
                  </p>
                  <p className="mt-1 text-sm font-medium text-primary">
                    {r.netFromA > 0
                      ? "Parent A pays Parent B"
                      : r.netFromA < 0
                        ? "Parent B pays Parent A"
                        : "No support owed"}
                  </p>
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
