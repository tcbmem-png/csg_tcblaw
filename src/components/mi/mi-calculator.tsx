/** Michigan: net monthly incomes, one table, two low-income tests, and an offset for overnights. */
import { useMemo, useState } from "react";
import { ReviewBanner } from "@/components/review-banner";
import {
  calculateMi,
  MI_THRESHOLD,
  type MiMethod,
  type MiParent,
  type MiStatus,
} from "@/lib/calc/states/mi/calc";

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
  untaxed: "",
  taxes: "",
  cityTax: "",
  deductions: "",
  insurance: "",
  otherInsurance: "",
  childCare: "",
  claimed: 0,
  otherChildren: 0,
  status: "single" as MiStatus,
};
type Form = typeof START;
type Amount = Exclude<keyof Form, "claimed" | "otherChildren" | "status">;

const toParent = (f: Form): MiParent => ({
  gross: num(f.gross),
  untaxed: num(f.untaxed),
  taxes: f.taxes.trim() ? num(f.taxes) : undefined,
  cityTax: num(f.cityTax),
  deductions: num(f.deductions),
  insurance: num(f.insurance),
  otherInsurance: num(f.otherInsurance),
  childCare: num(f.childCare),
  claimed: f.claimed,
  otherChildren: f.otherChildren,
  status: f.status,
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

function ParentFields({
  name,
  form,
  taxes,
  set,
}: {
  name: string;
  form: Form;
  taxes: number;
  set: (f: Form) => void;
}) {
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
        {field("gross", "Gross monthly wages", "Before taxes.")}
        <label className="text-sm font-medium">
          Files taxes as
          <select
            value={form.status}
            onChange={(e) => set({ ...form, status: e.target.value as MiStatus })}
            className={box}
          >
            <option value="single">Single</option>
            <option value="hoh">Head of household</option>
            <option value="joint">Married, jointly</option>
            <option value="separate">Married, separately</option>
          </select>
        </label>
        <Count
          label="Children claimed on taxes"
          from={0}
          to={8}
          value={form.claimed}
          set={(claimed) => set({ ...form, claimed })}
        />
        {field(
          "insurance",
          "The children's health insurance, monthly",
          "Only the part that covers the children in this case.",
        )}
      </div>
      <details className="mt-4">
        <summary className="cursor-pointer text-sm underline decoration-rule underline-offset-2">
          Child care, taxes and other children
        </summary>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {field(
            "childCare",
            "Child care this parent pays, monthly",
            "For the children in this case under 13, less any subsidy.",
          )}
          {field("untaxed", "Income that is not taxed, monthly")}
          {field("taxes", "Taxes, monthly", `Left blank, an estimate of ${money(taxes)}.`)}
          {field("cityTax", "City income tax, monthly")}
          {field(
            "deductions",
            "Other deductions, monthly",
            "Union dues, required retirement, the parent's own health insurance.",
          )}
          <Count
            label="Children from other relationships"
            from={0}
            to={5}
            value={form.otherChildren}
            set={(otherChildren) => set({ ...form, otherChildren })}
          />
          {form.otherChildren > 0 &&
            field("otherInsurance", "Health insurance for those children, monthly")}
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
const pct = (n: number) => `${(n * 100).toFixed(2)}%`;
const signed = (n: number) => (n < 0 ? `−${money(-n)}` : money(n));
const METHOD: Record<MiMethod, { cite: string; note: string }> = {
  general: { cite: "MCSF 3.02(B)", note: "A share of the table's amount for both incomes." },
  transition: { cite: "MCSF 3.02(D)", note: "The low-income step is less, so it is used." },
  low: { cite: "MCSF 3.02(C)", note: `Net income is $${MI_THRESHOLD} or less: 10% of it.` },
};

export function MiCalculator() {
  const [a, setA] = useState(START);
  const [b, setB] = useState(START);
  const [children, setChildren] = useState(1);
  const [nights, setNights] = useState("");
  const [noMedical, setNoMedical] = useState(false);
  const [benefits, setBenefits] = useState("");

  const nightsA = Math.min(365, num(nights));
  const { r, state } = useMemo(() => {
    const inputs = {
      a: toParent(a),
      b: toParent(b),
      children,
      nightsA,
      noMedical,
      benefits: num(benefits),
    };
    return { r: calculateMi(inputs), state: calculateMi({ ...inputs, asState: true }) };
  }, [a, b, children, nightsA, noMedical, benefits]);

  const ready = num(a.gross) + num(b.gross) + num(a.untaxed) + num(b.untaxed) > 0;
  const payer = r.payer;
  const from = r.basePayer;
  const differs = state.total !== r.total || (state.payer !== payer && r.total > 0);

  const lines: Line[] = [
    {
      label: "Net income together",
      cite: "MCSF chapter 2",
      amount: money(r.together),
      note: `Parent A ${money(r.parents.a.net)}, Parent B ${money(r.parents.b.net)}.`,
    },
    ...(["a", "b"] as const).map((w) => ({
      label: `${name(w)}'s base support`,
      cite: METHOD[r.base[w].method].cite,
      amount: money(r.base[w].amount),
      note:
        r.base[w].method === "general"
          ? `${pct(r.family === r.parents[w].net ? 1 : r.share[w])} of the table's amount for ${kids(children)}.`
          : METHOD[r.base[w].method].note,
    })),
    {
      label: `After counting overnights, ${name(from)} pays`,
      cite: "MCSF 3.03",
      amount: money(r.baseAfterTime),
      note: `${nightsA} a year with Parent A, ${365 - nightsA} with Parent B.`,
    },
  ];
  if (r.insurance !== 0)
    lines.push({
      label: "Health insurance, split by share",
      cite: "MCSF 3.05(C)",
      amount: signed(r.insurance),
    });
  if (r.medical > 0)
    lines.push({
      label: "Everyday medical costs",
      cite: "MCSF 3.04(B)",
      amount: money(r.medical),
      note: `${pct(r.share[from])} of $${200 * Math.min(children, 5)} a year.`,
    });
  if (r.care !== 0)
    lines.push({
      label: "Child care, split by share",
      cite: "MCSF 3.06",
      amount: signed(r.care),
      note:
        r.credit.a + r.credit.b > 0
          ? `After a federal tax credit of ${money(r.credit.a + r.credit.b)} a month.`
          : undefined,
    });
  if (r.benefits > 0)
    lines.push({
      label: "Benefits the children already get",
      cite: "MCSF 3.07",
      amount: `−${money(r.benefits)}`,
    });

  if (payer !== from)
    lines.push({
      label: "Put together",
      cite: "MCSF 3.05(C)(2)(c), 3.06(C)(3)",
      amount: signed(r.sum),
      note: `Less than zero. ${name(from)} already pays more of the added costs, so ${name(payer)} pays the difference.`,
    });

  return (
    <div className="text-ink">
      <ReviewBanner code="MI" />
      <div className="border-b border-rule bg-cream">
        <div className="mx-auto max-w-6xl px-6 py-6">
          <a href="/" className={`${kicker} text-muted-foreground hover:text-primary`}>
            ← All calculators
          </a>
          <p className={`mt-3 ${kicker} text-primary`}>
            Michigan · 2025 Child Support Formula (MCSF)
          </p>
          <h1 className="mt-2 font-serif text-3xl">Michigan child support</h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink/80">
            Michigan figures what each parent owes from both incomes after taxes, then weighs the
            two against each other by overnights.{" "}
            <a href="/mi/how-it-works" className={link}>
              How it works
            </a>{" "}
            ·{" "}
            <a href="/mi/about" className={link}>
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
              Overnights a year with Parent A
              <input
                inputMode="decimal"
                value={nights}
                onChange={(e) => setNights(e.target.value)}
                placeholder="0"
                className={box}
              />
              <span className="mt-1 block text-xs font-normal text-muted-foreground">
                The other {365 - nightsA} are with Parent B. Use the average if the children differ.
              </span>
            </label>
          </div>
          <ParentFields name="Parent A" form={a} taxes={r.parents.a.figured} set={setA} />
          <ParentFields name="Parent B" form={b} taxes={r.parents.b.figured} set={setB} />
          <details className="border-t border-rule pt-5">
            <summary className="cursor-pointer text-sm underline decoration-rule underline-offset-2">
              Medical costs and benefits for the children
            </summary>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Money
                label={`Benefits the children get on ${name(payer)}'s record, monthly`}
                hint="Social Security or veterans' benefits. Count them in that parent's untaxed income too."
                value={benefits}
                set={setBenefits}
              />
              <label className="flex items-start gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={noMedical}
                  onChange={(e) => setNoMedical(e.target.checked)}
                  className="mt-1"
                />
                Leave everyday medical costs out, as when both parents take the children for care
              </label>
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
                    {money(r.total)}
                    <span className="text-base text-muted-foreground">/month</span>
                  </p>
                  <p className="mt-1 text-sm font-medium text-primary">
                    {r.total > 0 ? `${name(payer)} pays ${name(other(payer))}` : "No support owed"}
                  </p>
                  {differs && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      The state's calculator would show {money(state.total)}. It rounds each share
                      to a whole percent and uses last year's Michigan tax exemption.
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
            {ready && r.tiers.length > 1 && (
              <details className="border-t border-rule pt-3 text-sm">
                <summary className="cursor-pointer underline decoration-rule underline-offset-2">
                  As the children grow up
                </summary>
                <p className="mt-2 text-xs text-muted-foreground">
                  Base support after overnights, for fewer children (MCSF 1.02(C)).
                </p>
                <ul className="mt-2 space-y-1">
                  {r.tiers
                    .slice(0, -1)
                    .reverse()
                    .map((t) => (
                      <li key={t.children} className="flex justify-between gap-4">
                        <span>{kids(t.children)}</span>
                        <span className="font-medium">
                          {money(t.amount)}
                          {t.payer !== from && t.amount > 0 ? `, ${name(t.payer)} pays` : ""}
                        </span>
                      </li>
                    ))}
                </ul>
              </details>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
