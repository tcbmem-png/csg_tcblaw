/** Nebraska: one table amount on net income, a floor the paying parent keeps, and a joint custody worksheet. */
import { useMemo, useState } from "react";
import { ReviewBanner } from "@/components/review-banner";
import { calculateNe, NE_RESERVE, type NeParent } from "@/lib/calc/states/ne/calc";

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
  net: "",
  insurance: "",
  childCare: "",
  untaxed: "",
  requiredRetirement: "",
  retirement: "",
  otherSupport: "",
  ownInsurance: "",
  selfEmployed: false,
};
type Form = typeof START;
type Amount = Exclude<keyof Form, "selfEmployed">;

const toParent = (f: Form): NeParent => ({
  gross: num(f.gross),
  net: f.net.trim() === "" ? undefined : num(f.net),
  insurance: num(f.insurance),
  childCare: num(f.childCare),
  untaxed: num(f.untaxed),
  requiredRetirement: num(f.requiredRetirement),
  retirement: num(f.retirement),
  otherSupport: num(f.otherSupport),
  ownInsurance: num(f.ownInsurance),
  selfEmployed: f.selfEmployed,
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
        {field("gross", "Gross monthly income", "Before taxes. We estimate the taxes.")}
        {field(
          "insurance",
          "The children's health insurance, monthly",
          "Only the part for these children.",
        )}
        {field("childCare", "Child care this parent pays, monthly", "For work or school.")}
      </div>
      <details className="mt-4">
        <summary className="cursor-pointer text-sm underline decoration-rule underline-offset-2">
          Net pay, retirement, other children and self-employment
        </summary>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {field("net", "Net monthly income, if known", "After taxes. Replaces our estimate.")}
          {field("untaxed", "Income that is not taxed, monthly")}
          {field("otherSupport", "Support paid for other children")}
          {field("requiredRetirement", "Retirement the job requires")}
          {field("retirement", "Other retirement savings", "Up to 4% of gross counts.")}
          {field("ownInsurance", "This parent's own health insurance", "Up to 5% of gross counts.")}
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.selfEmployed}
              onChange={(e) => set({ ...form, selfEmployed: e.target.checked })}
            />
            Self-employed
          </label>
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
export function NeCalculator() {
  const [a, setA] = useState(START);
  const [b, setB] = useState(START);
  const [children, setChildren] = useState(1);
  const [daysB, setDaysB] = useState("");

  const r = useMemo(
    () =>
      calculateNe({
        a: toParent(a),
        b: toParent(b),
        children,
        daysA: 365 - Math.min(365, num(daysB)),
      }),
    [a, b, children, daysB],
  );
  const ready =
    num(a.gross) + num(b.gross) + num(a.net) + num(b.net) + num(a.untaxed) + num(b.untaxed) > 0;
  const me = r.payer;
  const who = name(me);

  const lines: Line[] = [
    {
      label: "Both parents' net income",
      cite: "§ 4-205",
      amount: money(r.combined),
      note: `Parent A ${money(r.parents.a.net)} (${pct(r.share.a * 100)}), Parent B ${money(r.parents.b.net)} (${pct(r.share.b * 100)}).`,
    },
    {
      label: `The table amount for ${kids(children)}`,
      cite: "Table 1",
      amount: money(r.basic),
    },
  ];
  if (r.joint) {
    lines.push({
      label: "Joint custody: the table amount times 1.5",
      cite: "§ 4-212, worksheet 3",
      amount: money(r.basic * 1.5),
      note: `For ${r.days.a} and ${r.days.b} days, Parent A owes ${money(r.own.a)} and Parent B owes ${money(r.own.b)}. The difference is ${money(Math.abs(r.own.a - r.own.b))}.`,
    });
    if (Math.round(r.toward) !== 0)
      lines.push({
        label: `${name(r.toward > 0 ? "a" : "b")}'s part of the other parent's premium`,
        cite: "§ 4-215(A)",
        amount: money(Math.abs(r.toward)),
      });
  } else {
    if (r.premium > 0)
      lines.push({
        label: "The children's health insurance",
        cite: "§ 4-215(A)",
        amount: money(r.premium),
      });
    lines.push({
      label: `${who}'s share`,
      cite: "Worksheet 1",
      amount: money((r.basic + r.premium) * r.share[me]),
    });
    if (r.paid[me] > 0)
      lines.push({
        label: `The premium ${who} already pays`,
        cite: "Worksheet 1",
        amount: `−${money(r.paid[me])}`,
      });
  }
  if (r.limited)
    lines.push({
      label: "What the paying parent keeps",
      cite: "§§ 4-209, 4-218",
      amount: money(r.support),
      note: `${who} keeps ${money(NE_RESERVE)} a month net, but pays at least ${money(r.minimum)}. Without this step: ${money(r.before)}.`,
    });

  return (
    <div className="text-ink">
      <ReviewBanner code="NE" />
      <div className="border-b border-rule bg-cream">
        <div className="mx-auto max-w-6xl px-6 py-6">
          <a href="/" className={`${kicker} text-muted-foreground hover:text-primary`}>
            ← All calculators
          </a>
          <p className={`mt-3 ${kicker} text-primary`}>Nebraska · Court Rule § 4-201</p>
          <h1 className="mt-2 font-serif text-3xl">Nebraska child support</h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink/80">
            Nebraska looks up one amount for both parents' net income and splits it by share. The
            math changes when each parent has the children more than 142 days a year.{" "}
            <a href="/ne/how-it-works" className={link}>
              How it works
            </a>{" "}
            ·{" "}
            <a href="/ne/about" className={link}>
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
              Days a year with Parent B
              <input
                inputMode="numeric"
                value={daysB}
                onChange={(e) => setDaysB(e.target.value)}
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
                  {r.careTotal > 0 && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      Child care is decided apart. After the tax credit it is {money(r.careTotal)},
                      and {name(r.care >= 0 ? me : other(me))} would add up to{" "}
                      {money(Math.abs(r.care))} (§ 4-214).
                    </p>
                  )}
                  {r.ifJoint && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      From 109 to 142 days the court may use the joint custody worksheet:{" "}
                      {name(r.ifJoint.payer)} would pay {money(r.ifJoint.support)} (§ 4-212).
                    </p>
                  )}
                  {r.above && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      The table stops at $20,000 a month together. The court may go higher: the
                      rule's percentage gives {money(r.higher)} (§ 4-203(C)).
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
