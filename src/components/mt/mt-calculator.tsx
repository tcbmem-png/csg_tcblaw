/** Montana: Melson formula. Personal allowance, the children's basic needs, then a standard of living share. */
import { useMemo, useState } from "react";
import { ReviewBanner } from "@/components/review-banner";
import { calculateMt, type MtParent } from "@/lib/calc/states/mt/calc";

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
  wages: "",
  selfEmployment: "",
  taxes: "",
  childCare: "",
  health: "",
  medical: "",
  untaxed: "",
  deductions: "",
  otherSupport: "",
  alimonyPaid: "",
  miles: "",
  travel: "",
  otherChildren: 0,
};
type Form = typeof START;
type Amount = Exclude<keyof Form, "otherChildren">;

const toParent = (f: Form): MtParent => ({
  wages: num(f.wages),
  selfEmployment: num(f.selfEmployment),
  taxes: num(f.taxes),
  childCare: num(f.childCare),
  health: num(f.health),
  medical: num(f.medical),
  untaxed: num(f.untaxed),
  deductions: num(f.deductions),
  otherSupport: num(f.otherSupport),
  alimonyPaid: num(f.alimonyPaid),
  miles: num(f.miles),
  travel: num(f.travel),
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
        {field("wages", "Yearly pay", "Before taxes. For monthly pay, times 12.")}
        {field(
          "taxes",
          "Yearly taxes, if you know them",
          "All income and payroll taxes. We estimate if blank.",
        )}
        {field(
          "childCare",
          "Yearly child care this parent pays",
          "For work, after the federal credit.",
        )}
        {field("health", "Yearly health insurance this parent pays", "The children's part.")}
      </div>
      <details className="mt-4">
        <summary className="cursor-pointer text-sm underline decoration-rule underline-offset-2">
          Other income, other children and travel
        </summary>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {field("selfEmployment", "Self-employment income", "After costs.")}
          {field("untaxed", "Income that isn't taxed", "And any earned income credit.")}
          <Count
            label="Other children at home"
            from={0}
            to={8}
            value={form.otherChildren}
            set={(otherChildren) => set({ ...form, otherChildren })}
          />
          {field("otherSupport", "Support ordered for other children")}
          {field("alimonyPaid", "Alimony paid", "By order.")}
          {field(
            "deductions",
            "Mandatory retirement and work costs",
            "Union dues, uniforms, tools.",
          )}
          {field(
            "medical",
            "Children's medical costs",
            "Regular, uninsured, over $250 for each child.",
          )}
          {field("miles", "Miles driven to see the children")}
          {field("travel", "Other travel to see the children", "Plane, bus or train.")}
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
export function MtCalculator() {
  const [a, setA] = useState(START);
  const [b, setB] = useState(START);
  const [children, setChildren] = useState(1);
  const [days, setDays] = useState("80");
  const [differ, setDiffer] = useState(false);
  const [each, setEach] = useState<string[]>(Array(8).fill("80"));

  const r = useMemo(
    () =>
      calculateMt({
        a: toParent(a),
        b: toParent(b),
        daysB: range(0, children - 1).map((k) => num(differ ? each[k] : days)),
      }),
    [a, b, children, days, differ, each],
  );
  const ready = r.income.a + r.income.b > 0;
  const me = r.payer;
  const who = name(me);

  const to = r.payee;
  const lines: Line[] = [
    {
      label: "Income after taxes and deductions",
      cite: "Line 3",
      amount: money(r.after[me]),
      note: `${who}, a year. ${money(r.taxes[me])} in taxes came off ${money(r.income[me])}.`,
    },
    {
      label: "Left after the personal allowance",
      cite: "Line 5",
      amount: money(r.available[me]),
      note: `Each parent keeps $20,748 first. ${name(to)} has ${money(r.available[to])} left.`,
    },
    {
      label: "What the children need",
      cite: "Line 13",
      amount: money(r.needs),
      note:
        r.supplement > 0
          ? `${money(r.primary)} basic, ${money(r.supplement)} for care, insurance and medical.`
          : undefined,
    },
  ];
  if (r.floor[me])
    lines.push({
      label: `${who}'s minimum`,
      cite: r.available[me] > 0 ? "Line 6" : "Worksheet C",
      amount: money(r.gross[me]),
      note:
        r.available[me] > 0 ? "12% of income after deductions." : "Below the personal allowance.",
    });
  else
    lines.push(
      {
        label: `${who}'s share, ${pct(r.share[me] * 100)}`,
        cite: "Line 16",
        amount: money(r.part[me]),
      },
      {
        label: "Standard of living adjustment",
        cite: "Line 20",
        amount: money(r.sola[me]),
        note:
          r.travel[me] > 0 ? `After ${money(r.travel[me])} for long-distance travel.` : undefined,
      },
    );
  if (r.paid[me] > 0)
    lines.push({
      label: `Costs ${who} already pays`,
      cite: "Line 23",
      amount: `-${money(r.paid[me])}`,
    });
  if (r.kind === "sole")
    lines.push({
      label: "Support for the year",
      cite: "Line 24",
      amount: money(r.net[me]),
      note: r.children > 1 ? "Each child's month is rounded, then added up." : undefined,
    });
  else {
    if (r.kind === "shared")
      lines.push({
        label: `${name(to)}'s yearly amount, the other way`,
        cite: "Line 22",
        amount: money(r.gross[to]),
        note: "Each amount drops 0.69% for every day past 110, and the smaller comes off.",
      });
    if (r.children > 1)
      r.kids.forEach((k, n) =>
        lines.push({
          label: `Child ${n + 1}, ${name(k.from)} pays`,
          cite: "Worksheet B",
          amount: money(k.monthly),
          note: `A month. ${k.days} days with Parent B.`,
        }),
      );
  }

  return (
    <div className="text-ink">
      <ReviewBanner code="MT" />
      <div className="border-b border-rule bg-cream">
        <div className="mx-auto max-w-6xl px-6 py-6">
          <a href="/" className={`${kicker} text-muted-foreground hover:text-primary`}>
            ← All calculators
          </a>
          <p className={`mt-3 ${kicker} text-primary`}>Montana · ARM 37.62.101</p>
          <h1 className="mt-2 font-serif text-3xl">Montana child support</h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink/80">
            Montana lets each parent keep enough to live on, covers the children&apos;s basic needs,
            then gives the children part of what is left.{" "}
            <a href="/mt/how-it-works" className={link}>
              How it works
            </a>{" "}
            ·{" "}
            <a href="/mt/about" className={link}>
              About
            </a>
          </p>
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl gap-8 px-6 py-8 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Count label="Children" from={1} to={8} value={children} set={setChildren} />
            {!differ && (
              <Money
                label="Days a year with Parent B"
                hint="Sharing starts past 110 days with each parent."
                value={days}
                set={setDays}
              />
            )}
            {children > 1 && (
              <label className="flex items-start gap-3 text-sm font-medium sm:col-span-2">
                <input
                  type="checkbox"
                  checked={differ}
                  onChange={(e) => setDiffer(e.target.checked)}
                  className="mt-1"
                />
                The children have different schedules
              </label>
            )}
            {differ &&
              range(0, children - 1).map((k) => (
                <Money
                  key={k}
                  label={`Child ${k + 1}: days a year with Parent B`}
                  value={each[k]}
                  set={(v) => setEach(each.map((d, n) => (n === k ? v : d)))}
                />
              ))}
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
