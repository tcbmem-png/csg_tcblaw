/** Iowa: net monthly incomes on one schedule, with a second look for a paying parent with low income. */
import { useMemo, useState } from "react";
import { ReviewBanner } from "@/components/review-banner";
import { calculateIa, IA_FLOOR, type IaInputs, type IaParent } from "@/lib/calc/states/ia/calc";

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
  taxes: "",
  supportReceived: "",
  supportPaid: "",
  otherOrders: "",
  otherDeductions: "",
  insurance: "",
  otherChildren: 0,
  married: false,
  selfEmployed: false,
};
type Form = typeof START;
type Amount = Exclude<keyof Form, "otherChildren" | "married" | "selfEmployed">;
type Who = "a" | "b";

const toParent = (f: Form): IaParent => ({
  gross: num(f.gross),
  taxes: f.taxes.trim() ? num(f.taxes) : undefined,
  supportReceived: num(f.supportReceived),
  supportPaid: num(f.supportPaid),
  otherOrders: num(f.otherOrders),
  otherDeductions: num(f.otherDeductions),
  insurance: num(f.insurance),
  otherChildren: f.otherChildren,
  married: f.married,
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
        {field("gross", "Gross monthly income", "Before taxes.")}
        {field(
          "insurance",
          "The children's health insurance, monthly",
          "Only the children's part, if this parent is ordered to carry it.",
        )}
        <Tick
          label="Self-employed"
          on={form.selfEmployed}
          set={(selfEmployed) => set({ ...form, selfEmployed })}
        />
        <Tick
          label="Married to someone else"
          on={form.married}
          set={(married) => set({ ...form, married })}
        />
      </div>
      <details className="mt-4">
        <summary className="cursor-pointer text-sm underline decoration-rule underline-offset-2">
          Taxes, other children and spousal support
        </summary>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {field(
            "taxes",
            "Taxes, monthly",
            `Left blank, ${money(taxes)}, figured the court's way.`,
          )}
          <Count
            label="Other children, with no order"
            from={0}
            to={5}
            value={form.otherChildren}
            set={(otherChildren) => set({ ...form, otherChildren })}
          />
          {field("otherOrders", "Support paid under other orders, monthly")}
          {field("otherDeductions", "Union dues and required licenses, monthly")}
          {field("supportReceived", "Spousal support received, monthly", "Not taxed.")}
          {field("supportPaid", "Spousal support paid, monthly")}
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

const name = (w: Who) => (w === "a" ? "Parent A" : "Parent B");
const other = (w: Who): Who => (w === "a" ? "b" : "a");
const pct = (n: number) => `${(n * 100).toFixed(1)}%`;

export function IaCalculator() {
  const [a, setA] = useState(START);
  const [b, setB] = useState(START);
  const [children, setChildren] = useState(1);
  const [home, setHome] = useState<IaInputs["care"]>("a");
  const [claimed, setClaimed] = useState(1);
  const [nights, setNights] = useState("");
  const [cashMedical, setCash] = useState(false);
  const [ssiOnly, setSsi] = useState(false);
  const [childCare, setChildCare] = useState("");
  const [inCare, setInCare] = useState(1);

  const r = useMemo(
    () =>
      calculateIa({
        a: toParent(a),
        b: toParent(b),
        children,
        care: home,
        claimedByA: claimed,
        nights: num(nights),
        cashMedical,
        ssiOnly,
        childCare: num(childCare),
        childrenInCare: Math.min(inCare, children),
      }),
    [a, b, children, home, claimed, nights, cashMedical, ssiOnly, childCare, inCare],
  );

  const ready = num(a.gross) + num(b.gross) > 0;
  const joint = home === "joint";
  const payer = r.payer;
  const parent = name(joint ? "b" : payer);

  const lines: Line[] = [
    {
      label: "Net income together",
      cite: "Rule 9.14, line A",
      amount: money(r.combined),
      note: `Parent A ${money(joint || home === "a" ? r.parents.a.net : r.netAway)}, Parent B ${money(joint || home === "a" ? r.netAway : r.parents.b.net)}.`,
    },
  ];
  if (r.kind === "joint") {
    lines.push({
      label: `The schedule's amount for ${kids(children)}`,
      cite: "Rule 9.14(3), line D",
      amount: money(r.together),
      note: "Times 1.5 for two homes, then half for the time.",
    });
    for (const w of ["a", "b"] as const)
      lines.push({
        label: `${name(w)}'s part`,
        cite: "Rule 9.14(3), line J",
        amount: money(r[w].total),
        note:
          r[w].insurance > 0
            ? `${money(r[w].insurance)} of it is for health insurance.`
            : undefined,
      });
  } else {
    if (r.shareOf !== null)
      lines.push({
        label: `${parent}'s ${pct(r.share)} of ${money(r.together)} for ${kids(children)}`,
        cite: "Rule 9.14(2), line F",
        amount: money(r.shareOf),
      });
    if (r.alone !== null)
      lines.push({
        label: `The amount on ${parent}'s income alone`,
        cite: "Rule 9.14(2), line D",
        amount: money(r.alone),
        note: r.area === "A" ? "Low income: only this counts." : "The smaller of the two is used.",
      });
    if (r.added > 0)
      lines.push({
        label: "Health insurance the other parent carries",
        cite: "Rule 9.14(2), line I",
        amount: money(r.added),
      });
    if (r.taken > 0)
      lines.push({
        label: `Health insurance ${parent} carries`,
        cite: "Rule 9.14(2), line I",
        amount: `−${money(r.taken)}`,
      });
    if (r.rate > 0)
      lines.push({
        label: `Overnights, ${pct(r.rate)} off`,
        cite: "Rule 9.9",
        amount: `−${money(r.credit)}`,
        note: `Not below $${IA_FLOOR[Math.min(children, 5) - 1]}.`,
      });
    if (r.care)
      lines.push({
        label: "Child care added",
        cite: "Rule 9.11A",
        amount: money(r.care.added),
        note:
          r.care.room < r.care.byShare
            ? `The share is ${money(r.care.byShare)}. It stops at half of pay after taxes.`
            : `${pct(r.care.careShare)} of ${money(r.care.monthly)}${r.care.taxCredit > 0 ? ", after an assumed tax credit" : ""}.`,
      });
    else if (num(childCare) > 0)
      lines.push({
        label: "Child care",
        cite: "Rule 9.11A(6)",
        amount: money(0),
        note: `Not added while ${parent}'s income is in the low-income area.`,
      });
    if (r.cash > 0)
      lines.push({
        label: "Cash medical support, on top",
        cite: "Rule 9.12(3)",
        amount: money(r.cash),
        note: `${r.percent}% of gross income.`,
      });
  }

  return (
    <div className="text-ink">
      <ReviewBanner code="IA" />
      <div className="border-b border-rule bg-cream">
        <div className="mx-auto max-w-6xl px-6 py-6">
          <a href="/" className={`${kicker} text-muted-foreground hover:text-primary`}>
            ← All calculators
          </a>
          <p className={`mt-3 ${kicker} text-primary`}>Iowa · Court Rules, chapter 9</p>
          <h1 className="mt-2 font-serif text-3xl">Iowa child support</h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink/80">
            Iowa looks up one amount for both parents' income after taxes and splits it by share. A
            paying parent with low income gets a second look, and the smaller amount counts.{" "}
            <a href="/ia/how-it-works" className={link}>
              How it works
            </a>{" "}
            ·{" "}
            <a href="/ia/about" className={link}>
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
              The children live
              <select
                value={home}
                onChange={(e) => setHome(e.target.value as IaInputs["care"])}
                className={box}
              >
                <option value="a">Mostly with Parent A</option>
                <option value="b">Mostly with Parent B</option>
                <option value="joint">Equally with both</option>
              </select>
            </label>
            {joint ? (
              <Count
                label="Children Parent A claims on taxes"
                from={0}
                to={children}
                value={Math.min(claimed, children)}
                set={setClaimed}
              />
            ) : (
              <label className="text-sm font-medium">
                Overnights a year with {parent}
                <input
                  inputMode="numeric"
                  value={nights}
                  onChange={(e) => setNights(e.target.value)}
                  placeholder="0"
                  className={box}
                />
                <span className="mt-1 block text-xs font-normal text-muted-foreground">
                  Court-ordered. They count from 128.
                </span>
              </label>
            )}
          </div>
          <ParentFields name="Parent A" form={a} taxes={r.parents.a.figured} set={setA} />
          <ParentFields name="Parent B" form={b} taxes={r.parents.b.figured} set={setB} />
          {!joint && (
            <details className="border-t border-rule pt-5">
              <summary className="cursor-pointer text-sm underline decoration-rule underline-offset-2">
                Child care, cash medical and SSI
              </summary>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Money
                  label={`Child care ${name(other(payer))} pays, monthly`}
                  hint="For children under 13, so that parent can work or study."
                  value={childCare}
                  set={setChildCare}
                />
                <Count
                  label="Children in child care"
                  from={1}
                  to={children}
                  value={Math.min(inCare, children)}
                  set={setInCare}
                />
                <Tick
                  label="Neither parent can get affordable health insurance, and the court orders cash medical support"
                  on={cashMedical}
                  set={setCash}
                />
                <Tick label={`${parent}'s only income is SSI`} on={ssiOnly} set={setSsi} />
              </div>
            </details>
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
                    {money(r.total)}
                    <span className="text-base text-muted-foreground">/month</span>
                  </p>
                  <p className="mt-1 text-sm font-medium text-primary">
                    {r.total > 0 ? `${name(payer)} pays ${name(other(payer))}` : "No support owed"}
                  </p>
                  {r.overTop && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      Over $30,000 a month together, a court decides. This uses the top of the
                      schedule, the least it can start from.
                    </p>
                  )}
                  {!joint && ssiOnly && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      Support is zero when the only income is SSI (rule 9.4).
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
