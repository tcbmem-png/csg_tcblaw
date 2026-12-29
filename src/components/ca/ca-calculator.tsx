/** California: the § 4055 formula on both parents' net income and time. */
import { useMemo, useState } from "react";
import { getStateByCode } from "@/lib/states";
import {
  calculateCa,
  caLowIncomeThreshold,
  type CaNet,
  type CaParent,
} from "@/lib/calc/states/ca/calc";
import { CA_TAX, type Filing } from "@/lib/calc/states/ca/taxes";

const box =
  "mt-1 block w-full rounded border border-rule bg-background px-3 py-2 text-sm text-ink outline-none focus:border-primary";
const link = "underline decoration-rule underline-offset-2 hover:text-primary";
const kicker = "font-mono text-[10px] uppercase tracking-widest";
const num = (s: string) => {
  const n = Number(s.replace(/[^0-9.]/g, ""));
  return Number.isFinite(n) ? n : 0;
};
const money = (n: number) =>
  (n < 0 ? "−$" : "$") +
  Math.abs(Math.round(n)).toLocaleString("en-US", { maximumFractionDigits: 0 });

const START = {
  wages: "",
  selfEmployment: "",
  otherTaxable: "",
  untaxed: "",
  health: "",
  preTax: false,
  union: "",
  retirement: "",
  supportPaid: "",
  net: "",
  childCare: "",
  healthCosts: "",
  /** Blank follows the time each parent has. */
  filing: "" as Filing | "",
  dependents: "",
};
type Form = typeof START;
type TextKey = Exclude<keyof Form, "preTax" | "filing">;

function toParent(f: Form, moreTime: boolean, children: number): CaParent {
  const filing = f.filing || (moreTime ? "hoh" : "single");
  return {
    wages: num(f.wages),
    selfEmployment: num(f.selfEmployment),
    otherTaxable: num(f.otherTaxable),
    untaxed: num(f.untaxed),
    filing,
    dependents: f.dependents.trim() === "" ? (moreTime ? children : 0) : num(f.dependents),
    healthInsurance: num(f.health),
    healthPreTax: f.preTax,
    unionDues: num(f.union),
    retirement: num(f.retirement),
    supportPaid: num(f.supportPaid),
    netOverride: f.net.trim() === "" ? undefined : num(f.net),
    childCare: num(f.childCare),
    healthCosts: num(f.healthCosts),
  };
}

function ParentFields({
  name,
  form,
  set,
  moreTime,
  children,
}: {
  name: string;
  form: Form;
  set: (f: Form) => void;
  moreTime: boolean;
  children: number;
}) {
  const field = (key: TextKey, label: string, hint?: string, placeholder = "0") => (
    <label className="block text-sm font-medium">
      {label}
      <input
        inputMode="decimal"
        value={form[key]}
        placeholder={placeholder}
        onChange={(e) => set({ ...form, [key]: e.target.value })}
        className={box}
      />
      {hint && <span className="mt-1 block text-xs font-normal text-muted-foreground">{hint}</span>}
    </label>
  );
  const drawer = "cursor-pointer text-sm underline decoration-rule underline-offset-2";
  return (
    <fieldset className="border-t border-rule pt-5">
      <legend className="pr-3 font-serif text-lg">{name}</legend>
      <div className="grid gap-4 sm:grid-cols-2">
        {field("wages", "Gross monthly wages")}
        {field("childCare", "Child care this parent pays, monthly", "For work or school.")}
      </div>
      <details className="mt-4">
        <summary className={drawer}>Other income and deductions</summary>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {field("selfEmployment", "Self-employment income, monthly", "After business expenses.")}
          {field("otherTaxable", "Other taxed income, monthly")}
          {field("untaxed", "Income that is not taxed, monthly")}
          {field("health", "Health insurance premiums, monthly")}
          <label className="flex items-start gap-2 text-sm sm:col-span-2">
            <input
              type="checkbox"
              checked={form.preTax}
              onChange={(e) => set({ ...form, preTax: e.target.checked })}
              className="mt-1"
            />
            Premiums come out of pay before tax
          </label>
          {field("union", "Required union dues, monthly")}
          {field("retirement", "Required retirement, monthly")}
          {field("supportPaid", "Court-ordered support paid to others, monthly")}
          {field("healthCosts", "Children's uninsured health costs paid, monthly")}
        </div>
      </details>
      <details className="mt-3">
        <summary className={drawer}>Taxes</summary>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-medium">
            Files as
            <select
              value={form.filing || (moreTime ? "hoh" : "single")}
              onChange={(e) => set({ ...form, filing: e.target.value as Filing })}
              className={box}
            >
              <option value="single">Single</option>
              <option value="hoh">Head of household</option>
            </select>
          </label>
          {field(
            "dependents",
            "Children claimed on taxes",
            "Under 17.",
            String(moreTime ? children : 0),
          )}
          {field(
            "net",
            "Net monthly income, if already worked out",
            "Replaces this parent's income, deductions and taxes.",
            "Computed",
          )}
        </div>
      </details>
    </fieldset>
  );
}

export function CaCalculator() {
  const [a, setA] = useState(START);
  const [b, setB] = useState(START);
  const [children, setChildren] = useState(1);
  const [time, setTime] = useState("20");
  const [fullAdjustment, setFullAdjustment] = useState(true);
  const note = getStateByCode("CA")?.reviewNote;

  const timeA = Math.min(100, num(time));
  const aMore = timeA > 50;
  const bMore = timeA <= 50;
  const on = new Date().toLocaleDateString("en-CA", { timeZone: "America/Los_Angeles" });
  const r = useMemo(
    () =>
      calculateCa({
        a: toParent(a, aMore, children),
        b: toParent(b, bMore, children),
        timeA,
        numChildren: children,
        on,
        lowIncome: fullAdjustment,
      }),
    [a, b, aMore, bMore, timeA, children, on, fullAdjustment],
  );
  const ready = r.a.gross > 0 || r.b.gross > 0;
  const name = (p: "a" | "b") => (p === "a" ? "Parent A" : "Parent B");

  const netLine = (who: string, n: CaNet) => ({
    label: `${who}, net income`,
    cite: "§ 4059",
    amount: money(n.net),
    note: n.taxes
      ? `${money(n.gross)} gross, less ${money(n.taxes.federal + n.taxes.state)} income tax, ${money(n.taxes.fica + n.taxes.selfEmploymentTax + n.taxes.sdi)} payroll taxes and ${money(n.deductions)} deductions.${n.taxes.federal + n.taxes.state < 0 ? " Tax below zero is a credit paid back." : ""}`
      : "The amount you entered.",
  });
  const lines: { label: string; cite: string; amount: string; note?: string }[] = [
    netLine("Parent A", r.a),
    netLine("Parent B", r.b),
    {
      label: "Share that goes to support, K",
      cite: "§ 4055(b)(3)",
      amount: r.k.toFixed(3),
      note: `On ${money(r.total)} together, with ${Math.round(r.timeHigher * 10) / 10}% of the time with the higher earner.`,
    },
    {
      label: "Formula amount",
      cite: "§ 4055(a), (b)(4)",
      amount: money(r.guideline),
      note:
        r.multiplier === 1
          ? "K times (higher net income, less that parent's time times the total)."
          : `Times ${r.multiplier} for ${children} children.`,
    },
  ];
  if (r.lowIncomeReduction !== null && fullAdjustment)
    lines.push({
      label: "Low-income adjustment",
      cite: "§ 4055(b)(7)",
      amount: "− " + money(r.lowIncomeReduction),
      note: `The most allowed. Net income is under ${money(caLowIncomeThreshold(on))}.`,
    });
  if (Math.abs(r.addOnsFromA) >= 0.5)
    lines.push({
      label: `Shared costs, ${r.addOnsFromA > 0 ? "Parent A" : "Parent B"}'s part`,
      cite: "§§ 4061, 4062(a)",
      amount: money(Math.abs(r.addOnsFromA)),
      note: `Split ${Math.round(r.addOnShareA * 100)}% Parent A, ${100 - Math.round(r.addOnShareA * 100)}% Parent B, by net income after support.`,
    });

  return (
    <div className="text-ink">
      <div className="border-b border-rule bg-cream">
        <div className="mx-auto max-w-6xl px-6 py-6">
          <a href="/" className={`${kicker} text-muted-foreground hover:text-primary`}>
            ← All calculators
          </a>
          <p className={`mt-3 ${kicker} text-primary`}>California · Family Code § 4055</p>
          <h1 className="mt-2 font-serif text-3xl">California child support</h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink/80">
            California uses a formula: both parents' net income, and the time each has the children.{" "}
            <a href="/ca/how-it-works" className={link}>
              How it works
            </a>{" "}
            ·{" "}
            <a href="/ca/about" className={link}>
              About
            </a>
          </p>
          {note && <p className="mt-3 max-w-3xl text-xs text-muted-foreground">{note}</p>}
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl gap-8 px-6 py-8 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-medium">
              Children
              <select
                value={children}
                onChange={(e) => setChildren(Number(e.target.value))}
                className={box}
              >
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            </label>
            <label className="text-sm font-medium">
              Percent of time with Parent A
              <input
                inputMode="decimal"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className={box}
              />
              <span className="mt-1 block text-xs font-normal text-muted-foreground">
                If it differs by child, use the average.
              </span>
            </label>
          </div>
          <ParentFields name="Parent A" form={a} set={setA} moreTime={aMore} children={children} />
          <ParentFields name="Parent B" form={b} set={setB} moreTime={bMore} children={children} />
          {r.lowIncomeReduction !== null && ready && (
            <label className="flex items-start gap-2 border-t border-rule pt-5 text-sm">
              <input
                type="checkbox"
                checked={fullAdjustment}
                onChange={(e) => setFullAdjustment(e.target.checked)}
                className="mt-1"
              />
              <span>
                Take the full low-income adjustment
                <span className="block text-xs text-muted-foreground">
                  It is presumed. A court can allow less if the result would be unjust. The range
                  here is {money(r.guideline - r.lowIncomeReduction)} to {money(r.guideline)} before
                  shared costs.
                </span>
              </span>
            </label>
          )}
        </div>

        <aside className="lg:sticky lg:top-4 lg:self-start">
          <div className="rounded-lg border border-rule bg-cream p-6">
            <div role="status">
              <p className={`${kicker} text-primary`}>Monthly support</p>
              {ready ? (
                <>
                  <p className="mt-2 font-serif text-4xl">
                    {money(Math.abs(r.netFromA))}
                    <span className="text-base text-muted-foreground">/mo</span>
                  </p>
                  <p className="mt-1 text-sm font-medium text-primary">
                    {Math.abs(r.netFromA) < 0.5
                      ? "No support owed"
                      : r.netFromA > 0
                        ? "Parent A pays Parent B"
                        : "Parent B pays Parent A"}
                  </p>
                  {r.payer && Math.abs(r.addOnsFromA) >= 0.5 && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      {name(r.payer)} owes {money(r.basic)} basic support. Shared costs are counted
                      in the total.
                    </p>
                  )}
                </>
              ) : (
                <p className="mt-3 text-sm text-muted-foreground">
                  Enter income to see the calculation.
                </p>
              )}
            </div>
            {ready && (
              <>
                <ol className="mt-4 divide-y divide-rule border-t border-rule text-sm">
                  {lines.map((s) => (
                    <li key={s.label} className="py-2.5">
                      <div className="flex justify-between gap-4">
                        <span>{s.label}</span>
                        <span className="whitespace-nowrap font-medium">{s.amount}</span>
                      </div>
                      <p className="font-mono text-[10px] text-muted-foreground">{s.cite}</p>
                      {s.note && <p className="mt-1 text-xs text-muted-foreground">{s.note}</p>}
                    </li>
                  ))}
                </ol>
                <p className="mt-3 text-xs text-muted-foreground">
                  {CA_TAX.year} federal taxes, and the latest California figures the state's own
                  calculator uses.
                </p>
              </>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
