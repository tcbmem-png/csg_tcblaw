/** Delaware's Melson formula: a floor for each parent, the children's needs, then a share of what is left. */
import { useMemo, useState } from "react";
import { ReviewBanner } from "@/components/review-banner";
import { calculateDe, DE_2026, type DeParent } from "@/lib/calc/states/de/calc";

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
  nontaxable: "",
  selfEmployment: "",
  pension: "",
  savings: "",
  deductions: "",
  childCare: "",
  tuition: "",
  insurance: "",
  otherChildren: false,
  threeHouseholds: false,
};
type Form = typeof START;
type Amount = Exclude<keyof Form, "otherChildren" | "threeHouseholds">;

const toParent = (f: Form): DeParent => ({
  gross: num(f.gross),
  nontaxable: num(f.nontaxable),
  selfEmployment: num(f.selfEmployment),
  pension: num(f.pension),
  savings: num(f.savings),
  deductions: num(f.deductions),
  childCare: num(f.childCare),
  tuition: num(f.tuition),
  insurance: num(f.insurance),
  otherChildren: f.otherChildren,
  threeHouseholds: f.threeHouseholds,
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

function Tick({ label, on, set }: { label: string; on: boolean; set: (on: boolean) => void }) {
  return (
    <label className="flex items-start gap-2 text-sm">
      <input
        type="checkbox"
        checked={on}
        onChange={(e) => set(e.target.checked)}
        className="mt-1"
      />
      {label}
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
        {field("childCare", "Work-related child care, monthly", "What this parent pays.")}
        {field(
          "insurance",
          "Health insurance that covers the children, monthly",
          "The whole premium. Half or three quarters of it counts.",
        )}
        <Tick
          label="Supports other children too"
          on={form.otherChildren}
          set={(otherChildren) => set({ ...form, otherChildren })}
        />
      </div>
      <details className="mt-4">
        <summary className="cursor-pointer text-sm underline decoration-rule underline-offset-2">
          Kinds of income and deductions
        </summary>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {field(
            "nontaxable",
            "Part of the income that is not taxed",
            "Veterans' benefits or military allowances. Not Social Security.",
          )}
          {field(
            "selfEmployment",
            "Part of the income from self-employment",
            "If this parent can show the tax was paid.",
          )}
          {field("pension", "Required retirement contribution")}
          {field(
            "savings",
            "Retirement savings by choice",
            "Counts only up to 5% of gross income.",
          )}
          {field(
            "deductions",
            "Other deductions, monthly",
            "Union dues, disability insurance, other health insurance, court-ordered alimony.",
          )}
          {field("tuition", "Private school or other main costs", "If the court allows them.")}
          <Tick
            label="Supports children in three or more households"
            on={form.threeHouseholds}
            set={(threeHouseholds) => set({ ...form, threeHouseholds })}
          />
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
const pct = (n: number) => `${Math.round(n * 100)}%`;

export function DeCalculator() {
  const [a, setA] = useState(START);
  const [b, setB] = useState(START);
  const [withA, setWithA] = useState(1);
  const [withB, setWithB] = useState(0);
  const [shared, setShared] = useState(0);
  const [nights, setNights] = useState("");
  const [incarcerated, setIncarcerated] = useState(false);
  const [benefits, setBenefits] = useState("");

  const children = withA + withB + shared;
  const r = useMemo(
    () =>
      children > 0
        ? calculateDe({
            a: toParent(a),
            b: toParent(b),
            withA,
            withB,
            shared,
            nights: num(nights),
            incarcerated,
            benefits: num(benefits),
          })
        : null,
    [a, b, children, withA, withB, shared, nights, incarcerated, benefits],
  );
  const ready = r !== null && num(a.gross) + num(b.gross) > 0;

  const lines: Line[] = [];
  if (r) {
    const me = r.payer;
    const mine = r.sides[me];
    const who = name(me);
    lines.push(
      {
        label: "Income left after each parent's own needs",
        cite: "Form 509, line 8",
        amount: money(r.total),
        note: `Parent A ${money(r.parents.a.available)}, Parent B ${money(r.parents.b.available)}, after $${DE_2026.selfSupport.toLocaleString()} each to live on.`,
      },
      {
        label: `The basic needs of ${kids(r.children)}`,
        cite: "Form 509, line 13",
        amount: money(r.need),
        note: "A set amount for each home, plus child care, tuition and part of health insurance.",
      },
      {
        label: `${who}'s ${pct(r.share[me])} of those needs`,
        cite: "Form 509, line 14",
        amount: money(r.primary[me]),
      },
      {
        label: `${r.solaPercent}% of what ${who} has left`,
        cite: "Form 509, line 18A",
        amount: money(r.sola[me]),
        note:
          r.offset > 0
            ? `High incomes: ${money(r.offset)} comes off each parent's income first.`
            : "The children's part in the parent's standard of living.",
      },
    );
    if (r.kept[me] > 0)
      lines.push({
        label: `Spent in ${who}'s own home`,
        cite: "Form 509, line 20",
        amount: `−${money(r.kept[me])}`,
      });
    if (r.parents[me].itemized > 0)
      lines.push({
        label: `Costs ${who} already pays`,
        cite: "Form 509, line 21",
        amount: `−${money(r.parents[me].itemized)}`,
      });
    if (mine.time > 0)
      lines.push({
        label: `Overnights, ${mine.timePercent}%`,
        cite: "Form 509, line 22",
        amount: `−${money(mine.time)}`,
      });
    if (mine.before > mine.most)
      lines.push({
        label: `The most ${who} can be ordered to pay`,
        cite: "Form 509, line 23C",
        amount: money(mine.most),
      });
    if (r.usedMinimum)
      lines.push({
        label: "The least a court orders",
        cite: "Rule 506(a)",
        amount: money(r.minimum),
        note: "A parent with a disability and little income can ask for less.",
      });
    if (incarcerated && !r.both)
      lines.push({
        label: "Half the minimum, after 180 days in custody",
        cite: "Rule 506(c)",
        amount: money(r.ordered),
      });
    if (r.benefits > 0)
      lines.push({
        label: "Social Security the children already get",
        cite: "Form 509i, line 1",
        amount: `−${money(r.benefits)}`,
      });
  }

  return (
    <div className="text-ink">
      <ReviewBanner code="DE" />
      <div className="border-b border-rule bg-cream">
        <div className="mx-auto max-w-6xl px-6 py-6">
          <a href="/" className={`${kicker} text-muted-foreground hover:text-primary`}>
            ← All calculators
          </a>
          <p className={`mt-3 ${kicker} text-primary`}>
            Delaware · Family Court Civil Rules 500 to 510
          </p>
          <h1 className="mt-2 font-serif text-3xl">Delaware child support</h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink/80">
            Delaware lets each parent keep enough to live on, covers the children's basic needs
            next, then gives the children a share of what is left.{" "}
            <a href="/de/how-it-works" className={link}>
              How it works
            </a>{" "}
            ·{" "}
            <a href="/de/about" className={link}>
              About
            </a>
          </p>
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl gap-8 px-6 py-8 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Count
              label="Children living mostly with Parent A"
              from={0}
              to={6}
              value={withA}
              set={setWithA}
            />
            <Count
              label="Children living mostly with Parent B"
              from={0}
              to={6}
              value={withB}
              set={setWithB}
            />
            <Count
              label="Children living equally with both"
              from={0}
              to={6}
              value={shared}
              set={setShared}
            />
            {r && !r.both && (
              <label className="text-sm font-medium">
                Overnights a year with {name(r.payer)}
                <input
                  inputMode="numeric"
                  value={nights}
                  onChange={(e) => setNights(e.target.value)}
                  placeholder="0"
                  className={box}
                />
                <span className="mt-1 block text-xs font-normal text-muted-foreground">
                  They count from 80. From 164, choose “equally with both.”
                </span>
              </label>
            )}
          </div>
          <ParentFields name="Parent A" form={a} set={setA} />
          <ParentFields name="Parent B" form={b} set={setB} />
          <details className="border-t border-rule pt-5">
            <summary className="cursor-pointer text-sm underline decoration-rule underline-offset-2">
              Disability benefits and time in custody
            </summary>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Money
                label="Social Security the children get on the paying parent's disability, monthly"
                hint="Count it in that parent's gross income too."
                value={benefits}
                set={setBenefits}
              />
              <Tick
                label="The paying parent has been in custody more than 180 days, with no money to pay"
                on={incarcerated}
                set={setIncarcerated}
              />
            </div>
          </details>
        </div>

        <aside className="lg:sticky lg:top-4 lg:self-start">
          <div className="rounded-lg border border-rule bg-cream p-6">
            <div role="status">
              <p className={`${kicker} text-primary`}>Monthly support</p>
              {!ready || !r ? (
                <p className="mt-3 text-sm text-muted-foreground">
                  Enter the children and income to see the calculation.
                </p>
              ) : (
                <>
                  <p className="mt-2 font-serif text-4xl">
                    {money(r.support)}
                    <span className="text-base text-muted-foreground">/month</span>
                  </p>
                  <p className="mt-1 text-sm font-medium text-primary">
                    {r.support > 0
                      ? `${name(r.payer)} pays ${name(other(r.payer))}`
                      : "No support owed"}
                  </p>
                  {r.tooSmall && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      The formula gives {money(r.sides[r.payer].net)}. With children in both homes,
                      nothing under $50 is ordered (Rule 503(d)(5)).
                    </p>
                  )}
                  {!r.both && num(nights) >= 164 && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      At 164 or more overnights in each home, count the children as living equally
                      with both.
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
