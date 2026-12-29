/** Missouri: Form 14 on gross income, a second low-income calculation, and a credit for overnights. */
import { useMemo, useState } from "react";
import { ReviewBanner } from "@/components/review-banner";
import { calculateMo, type MoParent } from "@/lib/calc/states/mo/calc";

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
  maintenanceReceived: "",
  maintenancePaid: "",
  otherSupport: "",
  otherChildrenSupport: "",
  childCare: "",
  insurance: "",
  medical: "",
  extra: "",
  otherChildren: 0,
};
type Form = typeof START;
type Amount = Exclude<keyof Form, "otherChildren">;

const toParent = (f: Form): MoParent => ({
  gross: num(f.gross),
  maintenanceReceived: num(f.maintenanceReceived),
  maintenancePaid: num(f.maintenancePaid),
  otherSupport: num(f.otherSupport),
  otherChildrenSupport: num(f.otherChildrenSupport),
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
        {field("gross", "Gross monthly income", "Before taxes, from every source.")}
        {field("childCare", "Child care this parent pays, monthly", "For work.")}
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
          Orders, maintenance and other costs
        </summary>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {field("otherSupport", "Court-ordered support paid for children not in this case")}
          {form.otherChildren > 0 &&
            field("otherChildrenSupport", "Support received for the other children at home")}
          {field("maintenanceReceived", "Court-ordered maintenance received")}
          {field("maintenancePaid", "Court-ordered maintenance paid")}
          {field(
            "medical",
            "Regular medical costs insurance does not cover, monthly",
            "Agreed on or ordered.",
          )}
          {field("extra", "Tuition, tutoring or activities, monthly", "Agreed on or ordered.")}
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
export function MoCalculator() {
  const [a, setA] = useState(START);
  const [b, setB] = useState(START);
  const [children, setChildren] = useState(1);
  const [nightsB, setNightsB] = useState("");
  const [inCare, setInCare] = useState(-1);

  const r = useMemo(
    () =>
      calculateMo({
        a: toParent(a),
        b: toParent(b),
        children,
        nightsA: 365 - Math.min(365, num(nightsB)),
        childrenInCare: inCare < 0 ? undefined : Math.min(inCare, children),
      }),
    [a, b, children, nightsB, inCare],
  );
  const ready = num(a.gross) + num(b.gross) > 0;
  const me = r.payer;
  const who = name(me);
  const them = name(other(me));

  const lines: Line[] = [
    {
      label: "Both parents' adjusted income",
      cite: "Form 14, lines 3 and 4",
      amount: money(r.combined),
      note: `Parent A ${pct(r.share.a)}, Parent B ${pct(r.share.b)}.`,
    },
    {
      label: `The schedule amount for ${kids(children)}`,
      cite: "Form 14, line 5",
      amount: money(r.basic),
    },
  ];
  if (r.extras !== 0)
    lines.push({
      label: "Child care, insurance and other costs",
      cite: "Form 14, line 7",
      amount: money(r.extras),
      note:
        r.costs[other(me)].credit > 0
          ? `${money(r.costs[other(me)].credit)} comes off ${them}'s child care for the tax credit.`
          : undefined,
    });
  lines.push({
    label: `${who}'s share`,
    cite: "Form 14, line 9",
    amount: money(r.line9),
    note: r.usesLow
      ? `Low income. The schedule on ${who}'s income alone is ${money(r.ownBasic)}, and the lower calculation counts.`
      : undefined,
  });
  if (r.costs[me].total > 0)
    lines.push({
      label: `Costs ${who} already pays`,
      cite: "Form 14, line 10",
      amount: `−${money(r.costs[me].total)}`,
    });
  if (r.timeAllowed)
    lines.push({
      label: "Credit for overnights",
      cite: "Form 14, line 11",
      amount: `−${money(r.timeCredit)}`,
      note: `${r.percent}% of the schedule amount for ${r.nights[me]} overnights.`,
    });
  else if (r.percent > 0)
    lines.push({
      label: "Credit for overnights",
      cite: "Form 14, line 11",
      amount: "Not counted",
      note:
        `The form holds back the ${r.percent}% credit when ${them}'s adjusted income is ${money(r.limit)} or less.` +
        (r.timeMay
          ? ` It may still be given here, because support would leave ${who} at or under that figure too. With it: ${money(r.withTime)}.`
          : ""),
    });

  return (
    <div className="text-ink">
      <ReviewBanner code="MO" />
      <div className="border-b border-rule bg-cream">
        <div className="mx-auto max-w-6xl px-6 py-6">
          <a href="/" className={`${kicker} text-muted-foreground hover:text-primary`}>
            ← All calculators
          </a>
          <p className={`mt-3 ${kicker} text-primary`}>
            Missouri · Supreme Court Rule 88.01, Form 14
          </p>
          <h1 className="mt-2 font-serif text-3xl">Missouri child support</h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink/80">
            Missouri's Form 14 looks up one amount for both parents' gross income and splits it by
            share. Overnights take a percentage off.{" "}
            <a href="/mo/how-it-works" className={link}>
              How it works
            </a>{" "}
            ·{" "}
            <a href="/mo/about" className={link}>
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
                The rest are with Parent A. The credit starts at 36.
              </span>
            </label>
          </div>
          <ParentFields name="Parent A" form={a} set={setA} />
          <ParentFields name="Parent B" form={b} set={setB} />
          {num(a.childCare) + num(b.childCare) > 0 && (
            <div className="grid gap-4 border-t border-rule pt-5 sm:grid-cols-2">
              <Count
                label="Children in care who are under 13, or disabled"
                from={0}
                to={children}
                value={inCare < 0 ? children : Math.min(inCare, children)}
                set={setInCare}
              />
            </div>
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
                  {r.equal && r.support > 0 && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      With equal time, the parent with more income is presumed to pay. Evidence can
                      change that.
                    </p>
                  )}
                  {r.aboveSchedule && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      The schedule stops at $40,000 a month together. A court decides above it.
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
