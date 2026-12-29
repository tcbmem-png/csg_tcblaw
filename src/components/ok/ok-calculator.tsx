/** Oklahoma: one schedule on gross income, a parenting time factor from 121 overnights, then shared costs. */
import { useMemo, useState } from "react";
import { ReviewBanner } from "@/components/review-banner";
import { calculateOk, OK_CASH, okCashLimit, type OkParent } from "@/lib/calc/states/ok/calc";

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
  childBenefits: "",
  alimony: "",
  debt: "",
  otherSupport: "",
  childCare: "",
  insurance: "",
  medical: "",
  travel: "",
  otherChildren: 0,
};
type Form = typeof START;
type Amount = Exclude<keyof Form, "otherChildren">;

const toParent = (f: Form): OkParent => ({
  gross: num(f.gross),
  selfEmployment: num(f.selfEmployment),
  childBenefits: num(f.childBenefits),
  alimony: num(f.alimony),
  debt: num(f.debt),
  otherSupport: num(f.otherSupport),
  childCare: num(f.childCare),
  insurance: num(f.insurance),
  medical: num(f.medical),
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
        {field("gross", "Gross monthly income", "Before taxes, from every source.")}
        {field("childCare", "Child care this parent pays, monthly", "For work or school.")}
        {field(
          "insurance",
          "The children's health insurance, monthly",
          "Only the part for these children.",
        )}
        <Count
          label="Other children living with this parent"
          from={0}
          to={6}
          value={form.otherChildren}
          set={(otherChildren) => set({ ...form, otherChildren })}
        />
      </div>
      <details className="mt-4">
        <summary className="cursor-pointer text-sm underline decoration-rule underline-offset-2">
          Self-employment, orders and other costs
        </summary>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {field("selfEmployment", "Part of the income from self-employment")}
          {field("otherSupport", "Court-ordered support paid for children living elsewhere")}
          {field("alimony", "Court-ordered alimony paid from an earlier case")}
          {field("debt", "Court-ordered payments on marital debt")}
          {field(
            "childBenefits",
            "Social Security or veterans' benefits the children get on this parent's record",
          )}
          {field("medical", "Regular medical costs this parent pays, monthly")}
          {field("travel", "Visitation travel this parent pays, monthly")}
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
const pct = (n: number) => `${(n * 100).toFixed(1)}%`;
const signed = (n: number) => (n < 0 ? `−${money(-n)}` : money(n));
/** Added or taken off, by the payer's side of a shared cost. */
const costNote = (n: number, who: string) =>
  n < 0
    ? `${who} already pays more than their share, so the rest comes off.`
    : `${who}'s share of the total, less what they already pay.`;

export function OkCalculator() {
  const [a, setA] = useState(START);
  const [b, setB] = useState(START);
  const [children, setChildren] = useState(1);
  const [nightsB, setNightsB] = useState("");
  const [uninsured, setUninsured] = useState(0);
  const [soonerCare, setSoonerCare] = useState("");

  const r = useMemo(
    () =>
      calculateOk({
        a: toParent(a),
        b: toParent(b),
        children,
        nightsA: 365 - Math.min(365, num(nightsB)),
        uninsured,
        soonerCare: soonerCare === "" ? undefined : (soonerCare as Who | "other"),
      }),
    [a, b, children, nightsB, uninsured, soonerCare],
  );
  const ready = num(a.gross) + num(b.gross) > 0;
  const me = r.payer;
  const mine = r.sides[me];
  const who = name(me);

  const lines: Line[] = [
    {
      label: "Both parents' adjusted income",
      cite: "§ 118A; form line 3",
      amount: money(r.combined),
      note: `Parent A ${pct(r.share.a)}, Parent B ${pct(r.share.b)}.`,
    },
    {
      label: `The schedule amount for ${kids(children)}`,
      cite: "§ 119; form line 5",
      amount: money(r.schedule),
    },
    {
      label: `${who}'s share`,
      cite: "§ 118D(C); form line 5",
      amount: money(r.base[me]),
    },
  ];
  if (r.factor > 0 && r.line7[me] !== r.base[me])
    lines.push({
      label: "After parenting time",
      cite: "§ 118E; form lines 6 and 7",
      amount: money(r.line7[me]),
      note: `The schedule amount is multiplied by ${r.factor}. Each parent's share is weighed by the other's overnights, and the difference is owed.`,
    });
  const costs: [string, string, number][] = [
    ["Child care", "§ 118G; form line 10", mine.care],
    ["Health insurance", "§ 118F(H); form line 13", mine.insurance],
    ["Visitation travel", "§ 118D(G); form line 15", mine.travel],
    ["Regular medical costs", "Form line 14", mine.medical],
  ];
  for (const [label, cite, n] of costs)
    if (n !== 0) lines.push({ label, cite, amount: signed(n), note: costNote(n, who) });
  if (mine.benefits > 0)
    lines.push({
      label: "Benefits the children already get",
      cite: "§ 118B(F), (G); form line 17",
      amount: `−${money(mine.benefits)}`,
    });
  if (mine.cashPart > 0)
    lines.push({
      label: "Cash medical support",
      cite: "§ 118F(F); form line 23",
      amount: money(mine.cashPart),
      note: `$${OK_CASH.perChild} for each child without insurance, by share. Together with insurance, no more than 5% of ${who}'s gross income.`,
    });

  return (
    <div className="text-ink">
      <ReviewBanner code="OK" />
      <div className="border-b border-rule bg-cream">
        <div className="mx-auto max-w-6xl px-6 py-6">
          <a href="/" className={`${kicker} text-muted-foreground hover:text-primary`}>
            ← All calculators
          </a>
          <p className={`mt-3 ${kicker} text-primary`}>Oklahoma · 43 O.S. §§ 118 to 119</p>
          <h1 className="mt-2 font-serif text-3xl">Oklahoma child support</h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink/80">
            Oklahoma looks up one amount for both parents' gross income and splits it by share.
            Overnights lower it once each parent has 121 a year.{" "}
            <a href="/ok/how-it-works" className={link}>
              How it works
            </a>{" "}
            ·{" "}
            <a href="/ok/about" className={link}>
              About
            </a>
          </p>
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl gap-8 px-6 py-8 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Count label="Children" from={1} to={6} value={children} set={setChildren} />
            <label className="text-sm font-medium">
              Overnights a year with Parent B
              <input
                inputMode="numeric"
                value={nightsB}
                onChange={(e) => setNightsB(e.target.value)}
                placeholder="0"
                className={box}
              />
              <span className="mt-1 block text-xs font-normal text-muted-foreground">
                The rest are with Parent A. They count once each parent has 121.
              </span>
            </label>
          </div>
          <ParentFields name="Parent A" form={a} set={setA} />
          <ParentFields name="Parent B" form={b} set={setB} />
          <details className="border-t border-rule pt-5">
            <summary className="cursor-pointer text-sm underline decoration-rule underline-offset-2">
              Children without health insurance
            </summary>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Count
                label="How many have none"
                from={0}
                to={children}
                value={Math.min(uninsured, children)}
                set={setUninsured}
              />
              <label className="text-sm font-medium">
                If they are on SoonerCare, who applied
                <select
                  value={soonerCare}
                  onChange={(e) => setSoonerCare(e.target.value)}
                  className={box}
                >
                  <option value="">Not on SoonerCare</option>
                  <option value="a">Parent A</option>
                  <option value="b">Parent B</option>
                  <option value="other">Someone else</option>
                </select>
              </label>
              <p className="text-xs text-muted-foreground sm:col-span-2">
                Nothing is added until the paying parent makes more than{" "}
                {money(okCashLimit(children))} a month, for {kids(children)}.
              </p>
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
              ) : (
                <>
                  <p className="mt-2 font-serif text-4xl">
                    {money(r.support)}
                    <span className="text-base text-muted-foreground">/month</span>
                  </p>
                  <p className="mt-1 text-sm font-medium text-primary">
                    {r.support > 0 ? `${who} pays ${name(other(me))}` : "No support owed"}
                  </p>
                  {r.aboveSchedule && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      The schedule stops at $15,000 a month together. A court decides what to add
                      above it (§ 119(B)).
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
