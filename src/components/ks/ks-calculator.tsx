/** Kansas: a schedule amount for each child by age, on gross income, with three ways to handle equal time. */
import { useMemo, useState } from "react";
import { ReviewBanner } from "@/components/review-banner";
import { calculateKs, type AgeCounts, type KsParent } from "@/lib/calc/states/ks/calc";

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
  business: "",
  otherSupport: "",
  maintenancePaid: "",
  maintenanceReceived: "",
  insurance: "",
  childCare: "",
  otherChildren: 0,
};
type Form = typeof START;
type Amount = Exclude<keyof Form, "otherChildren">;

const toParent = (f: Form): KsParent => ({
  gross: num(f.gross),
  business: num(f.business),
  otherSupport: num(f.otherSupport),
  maintenancePaid: num(f.maintenancePaid),
  maintenanceReceived: num(f.maintenanceReceived),
  insurance: num(f.insurance),
  childCare: num(f.childCare),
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
        {field(
          "childCare",
          "Child care this parent pays, monthly",
          "For work, after any tax credit.",
        )}
        {field(
          "insurance",
          "The children's health insurance, monthly",
          "Only the part for these children.",
        )}
        <Count
          label="Other children living with this parent"
          from={0}
          to={5}
          value={form.otherChildren}
          set={(otherChildren) => set({ ...form, otherChildren })}
        />
      </div>
      <details className="mt-4">
        <summary className="cursor-pointer text-sm underline decoration-rule underline-offset-2">
          Self-employment, orders and maintenance
        </summary>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {field("business", "Self-employment income, monthly", "After reasonable expenses.")}
          {field("otherSupport", "Support paid under orders in other cases")}
          {field(
            "maintenancePaid",
            "Court-ordered maintenance paid",
            "If ordered after 2018, raise it for taxes. Parents can agree on 25%.",
          )}
          {field("maintenanceReceived", "Court-ordered maintenance received", "Same rule.")}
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
const AGES = ["Children 0 to 5", "Children 6 to 11", "Children 12 to 18"];

export function KsCalculator() {
  const [a, setA] = useState(START);
  const [b, setB] = useState(START);
  const [ages, setAges] = useState<AgeCounts>([1, 0, 0]);
  const [nightsB, setNightsB] = useState("");
  const [direct, setDirect] = useState<"shared" | Who>("shared");

  const r = useMemo(
    () =>
      calculateKs({
        a: toParent(a),
        b: toParent(b),
        ages,
        nightsA: 365 - Math.min(365, num(nightsB)),
        direct,
      }),
    [a, b, ages, nightsB, direct],
  );
  const ready =
    num(a.gross) + num(b.gross) + num(a.business) + num(b.business) > 0 && r.children > 0;
  const me = r.payer;
  const who = name(me);

  const lines: Line[] = [
    {
      label: "Both parents' income",
      cite: "Worksheet, line D.2",
      amount: money(r.combined),
      note: `Parent A ${pct(r.share.a)}, Parent B ${pct(r.share.b)}.`,
    },
    {
      label: `The schedule amount for ${kids(r.children)}`,
      cite: "Worksheet, line D.4",
      amount: money(r.gross),
      note:
        r.more > 0
          ? `Read from the schedule for ${kids(r.family)}, counting ${who}'s others at home. Without them support is ${money(r.withoutMore)}.` +
            (r.moreIsUpToCourt ? " At this income, counting them is up to the court." : "")
          : undefined,
    },
  ];
  if (r.equal) {
    lines.push({
      label: "Half the difference between the two shares",
      cite: "Worksheet, line E.2",
      amount: money(r.half),
      note: `${name(r.higher)} owes it. Parent A's share is ${money(r.mine.a)}, Parent B's is ${money(r.mine.b)}.`,
    });
    if (r.direct !== "shared")
      lines.push({
        label: `${name(other(r.direct))}'s part of the children's direct costs`,
        cite: "Worksheet, line E.3",
        amount: money(r.add),
        note: `${r.rate}% of the schedule amount, owed to ${name(r.direct)}, who buys.`,
      });
  } else
    lines.push({
      label: `${who}'s share`,
      cite: "Worksheet, line D.5",
      amount: money(r.mine[me]),
    });
  if (r.insurance + r.childCare > 0)
    lines.push({
      label: "Insurance and child care",
      cite: "Worksheet, lines F to I.1",
      amount: `${r.costs < 0 ? "−" : ""}${money(Math.abs(r.costs))}`,
      note: `${who}'s share of ${money(r.insurance + r.childCare)}, less what ${who} already pays.`,
    });
  if (r.percent > 0)
    lines.push({
      label: "If the court adjusts for parenting time",
      cite: "Worksheet, line E.1",
      amount: `−${money(r.cut)}`,
      note: `${r.percent}% of ${who}'s share for ${r.nights[me]} overnights. It is up to the court, and not in the number above.`,
    });

  return (
    <div className="text-ink">
      <ReviewBanner code="KS" />
      <div className="border-b border-rule bg-cream">
        <div className="mx-auto max-w-6xl px-6 py-6">
          <a href="/" className={`${kicker} text-muted-foreground hover:text-primary`}>
            ← All calculators
          </a>
          <p className={`mt-3 ${kicker} text-primary`}>
            Kansas · Child Support Guidelines, July 2025
          </p>
          <h1 className="mt-2 font-serif text-3xl">Kansas child support</h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink/80">
            Kansas looks up an amount for each child by age, on both parents' gross income, and
            splits it by share.{" "}
            <a href="/ks/how-it-works" className={link}>
              How it works
            </a>{" "}
            ·{" "}
            <a href="/ks/about" className={link}>
              About
            </a>
          </p>
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl gap-8 px-6 py-8 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            {AGES.map((label, i) => (
              <Count
                key={label}
                label={label}
                from={0}
                to={Math.max(ages[i], 6 - r.children + ages[i])}
                value={ages[i]}
                set={(n) => setAges(ages.map((x, k) => (k === i ? n : x)) as AgeCounts)}
              />
            ))}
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
                The rest are with Parent A. Use each child's age at the nearest birthday.
              </span>
            </label>
          </div>
          <ParentFields name="Parent A" form={a} set={setA} />
          <ParentFields name="Parent B" form={b} set={setB} />
          {r.equal && (
            <div className="border-t border-rule pt-5">
              <label className="text-sm font-medium">
                Who buys clothing, school things and activities?
                <select
                  value={direct}
                  onChange={(e) => setDirect(e.target.value as "shared" | Who)}
                  className={box}
                >
                  <option value="shared">Both, under a written plan the court approves</option>
                  <option value="a">Parent A</option>
                  <option value="b">Parent B</option>
                </select>
              </label>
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
                  {r.percent > 0 && r.adjusted < r.support && (
                    <p className="mt-2 text-sm">
                      <strong className="font-medium">{money(r.adjusted)}</strong> if the court
                      adjusts for parenting time.
                    </p>
                  )}
                  {r.above && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      The schedule stops at $18,000 a month together. The court may go higher: its
                      formula gives {money(r.extended)}.
                    </p>
                  )}
                  {r.overAbility && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      {who} has {money(r.available)} a month over the poverty guideline for one
                      person. That is less than this number, so the court sets the amount.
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
