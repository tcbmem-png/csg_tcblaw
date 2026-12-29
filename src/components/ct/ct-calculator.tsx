/** Connecticut: weekly net income, one schedule amount split by share, and a shaded low-income area. */
import { useMemo, useState } from "react";
import { ReviewBanner } from "@/components/review-banner";
import { calculateCt, type CtParent } from "@/lib/calc/states/ct/calc";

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
  premiums: "",
  otherOrders: "",
  childCare: "",
  otherChildren: 0,
  untaxed: "",
  otherDeductions: "",
  childBenefit: "",
  selfEmployed: false,
};
type Form = typeof START;
type Amount = Exclude<keyof Form, "otherChildren" | "selfEmployed">;

const toParent = (f: Form): CtParent => ({
  gross: num(f.gross),
  net: f.net.trim() === "" ? undefined : num(f.net),
  premiums: num(f.premiums),
  otherOrders: num(f.otherOrders),
  childCare: num(f.childCare),
  untaxed: num(f.untaxed),
  otherDeductions: num(f.otherDeductions),
  childBenefit: num(f.childBenefit),
  otherChildren: f.otherChildren,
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
        {field("gross", "Gross weekly income", "Before taxes, up to 45 hours of work.")}
        {field("net", "Net weekly income, if known", "After taxes. Replaces our estimate.")}
        {field("premiums", "Health premiums, weekly", "For this parent and all their dependents.")}
        {field("childCare", "Child care this parent pays, weekly", "After any subsidy.")}
        <Count
          label="Other children who live with this parent"
          from={0}
          to={5}
          value={form.otherChildren}
          set={(otherChildren) => set({ ...form, otherChildren })}
        />
      </div>
      <details className="mt-4">
        <summary className="cursor-pointer text-sm underline decoration-rule underline-offset-2">
          Other orders, dues, benefits and self-employment
        </summary>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {field("otherOrders", "Support or alimony ordered for others, weekly")}
          {field(
            "otherDeductions",
            "Dues, uniforms, tools and ordered insurance, weekly",
            "Union dues, required uniforms and tools, court-ordered life or disability insurance.",
          )}
          {field("untaxed", "Income that isn't taxed, weekly")}
          {field(
            "childBenefit",
            "Social Security paid for the children on this parent's record, weekly",
          )}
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
export function CtCalculator() {
  const [a, setA] = useState(START);
  const [b, setB] = useState(START);
  const [children, setChildren] = useState(1);
  const [home, setHome] = useState<"a" | "b" | "shared">("a");

  const r = useMemo(
    () => calculateCt({ a: toParent(a), b: toParent(b), children, home }),
    [a, b, children, home],
  );
  const ready =
    num(a.gross) + num(b.gross) + num(a.net) + num(b.net) + num(a.untaxed) + num(b.untaxed) > 0;
  const me = r.payer;
  const who = name(me);

  const lines: Line[] = [
    {
      label: "Both parents' net income, a week",
      cite: "Line 15",
      amount: money(r.combined),
      note: `Parent A ${money(r.parents.a.net)}, Parent B ${money(r.parents.b.net)}. To the nearest $10 together.`,
    },
  ];
  if (r.low)
    lines.push({
      label: `Low income: the amount for ${kids(children)} on ${who}'s income alone`,
      cite: "§ 46b-215a-2c(c)(3)(A)",
      amount: money(r.basic),
      note: r.basic === 0 ? "The schedule starts at $150 a week." : undefined,
    });
  else {
    lines.push({
      label: `The schedule amount for ${kids(children)}`,
      cite: "Line 16",
      amount: money(r.basic),
    });
    lines.push({
      label: `${who}'s share, ${r.share[me]}%`,
      cite: "Lines 17 and 18",
      amount: money(r.part),
    });
  }
  if (r.benefit > 0)
    lines.push({
      label: "Social Security already paid for the children",
      cite: "Line 19",
      amount: money(r.benefit),
    });
  if (r.high)
    lines.push({
      label: "The most the guidelines presume",
      cite: "§ 46b-215a-2c(a)(2)",
      amount: money(r.most),
      note: "Above $6,000 a week together the court picks a number in this range.",
    });
  if (r.careCost > 0)
    lines.push({
      label: `Child care, paid on top: ${who}'s ${r.care}%`,
      cite: "Line 34",
      amount: money(r.careAmount),
      note: `Of ${money(r.careCost)} a week that ${name(r.payee)} pays.`,
    });

  return (
    <div className="text-ink">
      <ReviewBanner code="CT" />
      <div className="border-b border-rule bg-cream">
        <div className="mx-auto max-w-6xl px-6 py-6">
          <a href="/" className={`${kicker} text-muted-foreground hover:text-primary`}>
            ← All calculators
          </a>
          <p className={`mt-3 ${kicker} text-primary`}>Connecticut · Regs. § 46b-215a-2c</p>
          <h1 className="mt-2 font-serif text-3xl">Connecticut child support</h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink/80">
            Connecticut works by the week. One amount for both parents&apos; net income, split by
            share. These are the guidelines that took effect August 1, 2026.{" "}
            <a href="/ct/how-it-works" className={link}>
              How it works
            </a>{" "}
            ·{" "}
            <a href="/ct/about" className={link}>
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
              Where the children mostly live
              <select
                value={home}
                onChange={(e) => setHome(e.target.value as "a" | "b" | "shared")}
                className={box}
              >
                <option value="a">With Parent A</option>
                <option value="b">With Parent B</option>
                <option value="shared">About equally with both</option>
              </select>
            </label>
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
              ) : (
                <>
                  <p className="mt-2 font-serif text-4xl">
                    {money(r.support)}
                    <span className="text-base text-muted-foreground">/week</span>
                  </p>
                  <p className="mt-1 text-sm font-medium text-primary">
                    {r.support > 0 ? `${who} pays ${name(other(me))}` : "No support owed"}
                  </p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    A week. About {money((r.support * 52) / 12)} a month.
                    {r.high && ` The least in a range that runs to ${money(r.most)} a week.`}
                  </p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    On top: {r.medical}% of medical bills insurance doesn&apos;t cover, and {r.care}
                    % of child care {name(r.payee)} pays for work.
                  </p>
                  {r.shared && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      With shared custody the parent with more net income pays. The court may set
                      less (§ 46b-215a-5c(b)(6)(A)).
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
