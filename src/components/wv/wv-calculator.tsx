/** West Virginia: one table amount on gross income, a low-income step, and a second worksheet past 127 days. */
import { useMemo, useState } from "react";
import { ReviewBanner } from "@/components/review-banner";
import { calculateWv, type WvParent } from "@/lib/calc/states/wv/calc";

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
  overtime: "",
  otherSupport: "",
  maintenancePaid: "",
  studentLoan: "",
  childCare: "",
  insurance: "",
  medical: "",
  extra: "",
  otherChildren: 0,
};
type Form = typeof START;
type Amount = Exclude<keyof Form, "otherChildren">;

const toParent = (f: Form): WvParent => ({
  gross: num(f.gross),
  overtime: num(f.overtime),
  otherSupport: num(f.otherSupport),
  maintenancePaid: num(f.maintenancePaid),
  studentLoan: num(f.studentLoan),
  childCare: num(f.childCare),
  insurance: num(f.insurance),
  medical: num(f.medical),
  extra: num(f.extra),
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
        {field(
          "gross",
          "Gross monthly income",
          "Before taxes, from every source. Leave out overtime.",
        )}
        {field("childCare", "Child care this parent pays, monthly", "For work. The full cost.")}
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
          Overtime, orders, student loans and other costs
        </summary>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {field("overtime", "Average overtime pay, monthly", "Half counts.")}
          {field("otherSupport", "Support already ordered for other children")}
          {field("maintenancePaid", "Spousal support paid")}
          {field(
            "studentLoan",
            "This parent's own student loan payment",
            "Up to 25% of income, if the court allows.",
          )}
          {field(
            "medical",
            "Regular medical costs insurance does not cover, monthly",
            "The part over $250 a year for each child.",
          )}
          {field("extra", "Other costs, monthly", "Agreed on or ordered.")}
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
export function WvCalculator() {
  const [a, setA] = useState(START);
  const [b, setB] = useState(START);
  const [children, setChildren] = useState(1);
  const [nightsB, setNightsB] = useState("");

  const r = useMemo(
    () =>
      calculateWv({
        a: toParent(a),
        b: toParent(b),
        children,
        nightsA: 365 - Math.min(365, num(nightsB)),
      }),
    [a, b, children, nightsB],
  );
  const ready = num(a.gross) + num(b.gross) > 0;
  const me = r.payer;
  const who = name(me);

  const lines: Line[] = [
    {
      label: "Both parents' adjusted income",
      cite: "§ 48-13-403, line 2",
      amount: money(r.combined),
      note: `Parent A ${pct(r.share.a * 100)}, Parent B ${pct(r.share.b * 100)}.`,
    },
    {
      label: `The table amount for ${kids(children)}`,
      cite: "§ 48-13-301",
      amount: money(r.basic),
      note: r.below
        ? "Under $550 a month together the court may choose another amount."
        : undefined,
    },
  ];
  if (r.extras > 0)
    lines.push({
      label: "Child care, insurance and other costs",
      cite: "§§ 48-13-601, 48-13-602",
      amount: money(r.extras),
      note:
        r.credits > 0
          ? `${money(r.credits)} is taken off child care for the tax credit.`
          : undefined,
    });
  if (r.extended) {
    lines.push({
      label: "The table amount, raised by 60%",
      cite: "§ 48-13-502, line 5",
      amount: money(r.basic * 1.6),
      note: `For ${r.nights.a} and ${r.nights.b} overnights, Parent A owes ${money(r.own.a)} and Parent B owes ${money(r.own.b)}. The difference is ${money(Math.abs(r.own.a - r.own.b))}.`,
    });
    if (Math.round(r.short) !== 0)
      lines.push({
        label: `Costs ${name(r.short > 0 ? "a" : "b")} owes the other parent`,
        cite: "§ 48-13-502, line 15",
        amount: money(Math.abs(r.short)),
      });
  } else {
    lines.push({
      label: `${who}'s share`,
      cite: "§ 48-13-403, line 7",
      amount: money((r.basic + r.extras) * r.share[me]),
    });
    if (r.costs[me].total > 0)
      lines.push({
        label: `Costs ${who} already pays`,
        cite: "§ 48-13-403, line 8",
        amount: `−${money(r.costs[me].total)}`,
      });
  }
  if (r.lowApplies)
    lines.push({
      label: "Low-income limit",
      cite: "§ 48-13-404",
      amount: money(r.available),
      note: `80% of ${who}'s adjusted income, less $997, and at least $50. Without it: ${money(r.line9)}.`,
    });

  return (
    <div className="text-ink">
      <ReviewBanner code="WV" />
      <div className="border-b border-rule bg-cream">
        <div className="mx-auto max-w-6xl px-6 py-6">
          <a href="/" className={`${kicker} text-muted-foreground hover:text-primary`}>
            ← All calculators
          </a>
          <p className={`mt-3 ${kicker} text-primary`}>West Virginia · Code § 48-13-101</p>
          <h1 className="mt-2 font-serif text-3xl">West Virginia child support</h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink/80">
            West Virginia looks up one amount for both parents' gross income and splits it by share.
            The math changes when each parent has the children more than 127 days a year.{" "}
            <a href="/wv/how-it-works" className={link}>
              How it works
            </a>{" "}
            ·{" "}
            <a href="/wv/about" className={link}>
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
                The rest are with Parent A.
              </span>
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
                  {r.above && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      The table stops at $35,000 a month together. The court may go higher: the
                      Code's formula gives {money(r.higher)}.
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
