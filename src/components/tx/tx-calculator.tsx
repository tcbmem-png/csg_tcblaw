/** Texas: percentage of the obligor's net resources, with each step cited. */
import { useMemo, useState } from "react";
import { getStateByCode } from "@/lib/states";
import {
  calculateTx,
  TX_LOW_INCOME_LIMIT,
  TX_NET_RESOURCES_LIMIT,
  TX_TAX,
} from "@/lib/calc/states/tx/calc";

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

const START = {
  income: "",
  otherIncome: "",
  taxes: "",
  health: "",
  dental: "",
  union: "",
  stateTax: "",
  retirement: "",
  benefits: "",
};
type Key = keyof typeof START;

export function TxCalculator() {
  const [v, setV] = useState(START);
  const [selfEmployed, setSelfEmployed] = useState(false);
  const [insuranceBy, setInsuranceBy] = useState<"obligor" | "obligee">("obligor");
  const [numChildren, setNumChildren] = useState(1);
  const [otherChildren, setOtherChildren] = useState(0);
  const note = getStateByCode("TX")?.reviewNote;

  const r = useMemo(
    () =>
      calculateTx({
        income: num(v.income),
        otherIncome: num(v.otherIncome),
        selfEmployed,
        taxesOverride: v.taxes.trim() === "" ? undefined : num(v.taxes),
        healthInsurance: num(v.health),
        dentalInsurance: num(v.dental),
        insuranceBy,
        unionDues: num(v.union),
        stateIncomeTax: num(v.stateTax),
        mandatoryRetirement: num(v.retirement),
        childBenefits: num(v.benefits),
        numChildren,
        otherChildren,
      }),
    [v, selfEmployed, insuranceBy, numChildren, otherChildren],
  );
  const taxes = r.socialSecurity + r.medicare + r.federalIncomeTax;

  const field = (key: Key, label: string, hint?: string, placeholder = "0") => (
    <label className="block text-sm font-medium">
      {label}
      <input
        inputMode="decimal"
        value={v[key]}
        placeholder={placeholder}
        onChange={(e) => setV((p) => ({ ...p, [key]: e.target.value }))}
        className={box}
      />
      {hint && <span className="mt-1 block text-xs font-normal text-muted-foreground">{hint}</span>}
    </label>
  );

  const steps: Array<{ label: string; cite: string; amount: string; note?: string }> = [
    { label: "Gross monthly resources", cite: "§ 154.062(b)", amount: money(r.gross) },
    {
      label: "Social Security, Medicare and federal income tax",
      cite: "§§ 154.061(b), 154.062(d)(1), (2)",
      amount: "− " + money(taxes),
      note:
        v.taxes.trim() === ""
          ? `${TX_TAX.year} rates, single, standard deduction, whatever the parent's real filing status.`
          : "The amount you entered.",
    },
    {
      label: "Children's health and dental insurance",
      cite: "§ 154.062(d)(5)",
      amount: "− " + money(r.health + r.dental),
      note: r.insuranceLimited
        ? "Limited to 9 percent of gross for health and 1.5 percent for dental (§§ 154.181(e), 154.1815(a))."
        : undefined,
    },
    {
      label: "Union dues, state income tax, mandatory retirement",
      cite: "§ 154.062(d)(3), (4), (6)",
      amount: "− " + money(r.otherDeductions),
    },
    {
      label: "Monthly net resources",
      cite: "§ 154.062",
      amount: money(r.netResources),
      note: r.overLimit
        ? `The percentage applies to the first ${money(TX_NET_RESOURCES_LIMIT)}. A court may order more based on the parties' income and the child's proven needs (§ 154.126).`
        : r.lowIncome
          ? `Under ${money(TX_LOW_INCOME_LIMIT)}, the low-income percentages apply.`
          : undefined,
    },
    {
      label: `Percentage for ${numChildren} ${numChildren === 1 ? "child" : "children"}${otherChildren ? `, with ${otherChildren} other` : ""}`,
      cite: otherChildren ? "§§ 154.128, 154.129" : r.lowIncome ? "§ 154.125(c)" : "§ 154.125(b)",
      amount: `${r.percentage}%`,
    },
    { label: "Guideline support", cite: "§ 154.125", amount: money(r.guideline) },
  ];
  if (r.childBenefits > 0)
    steps.push({
      label: "Benefits paid to the child on the paying parent's record",
      cite: "§§ 154.132, 154.133",
      amount: "− " + money(r.childBenefits),
    });
  if (r.additionalSupport > 0)
    steps.push({
      label: "Insurance paid back to the other parent",
      cite: "§§ 154.182(b-1), 154.1825(d), 154.183",
      amount: "+ " + money(r.additionalSupport),
    });

  return (
    <div className="text-ink">
      <div className="border-b border-rule bg-cream">
        <div className="mx-auto max-w-6xl px-6 py-6">
          <a href="/" className={`${kicker} text-muted-foreground hover:text-primary`}>
            ← All calculators
          </a>
          <p className={`mt-3 ${kicker} text-primary`}>Texas · Tex. Fam. Code ch. 154</p>
          <h1 className="mt-2 font-serif text-3xl">Texas child support</h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink/80">
            Texas takes a percentage of the paying parent's net resources. The other parent's income
            is not in the formula.{" "}
            <a href="/tx/how-it-works" className={link}>
              How it works
            </a>{" "}
            ·{" "}
            <a href="/tx/about" className={link}>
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
              Children in this case
              <select
                value={numChildren}
                onChange={(e) => setNumChildren(Number(e.target.value))}
                className={box}
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            </label>
            <label className="text-sm font-medium">
              Other children the paying parent must support
              <select
                value={otherChildren}
                onChange={(e) => setOtherChildren(Number(e.target.value))}
                className={box}
              >
                {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            </label>
            <label className="text-sm font-medium">
              The paying parent is
              <select
                value={selfEmployed ? "self" : "employee"}
                onChange={(e) => setSelfEmployed(e.target.value === "self")}
                className={box}
              >
                <option value="employee">An employee</option>
                <option value="self">Self-employed</option>
              </select>
            </label>
            {field(
              "income",
              selfEmployed ? "Monthly self-employment income" : "Gross monthly wages",
              selfEmployed
                ? "After ordinary and necessary business expenses (§ 154.065)."
                : "Weekly pay times 52, divided by 12. Every two weeks, times 26, divided by 12.",
            )}
            {field(
              "otherIncome",
              "Other monthly income",
              "Rent after expenses, interest, retirement, Social Security other than SSI, and so on.",
            )}
            {field(
              "taxes",
              "Monthly taxes, if you have a better figure",
              "Leave blank and we compute Social Security, Medicare and federal income tax. Other income is treated as fully taxed.",
              "Computed",
            )}
          </div>
          <div className="grid gap-4 border-t border-rule pt-5 sm:grid-cols-2">
            <label className="text-sm font-medium sm:col-span-2">
              Who carries the children's insurance
              <select
                value={insuranceBy}
                onChange={(e) =>
                  setInsuranceBy(e.target.value === "obligee" ? "obligee" : "obligor")
                }
                className={box}
              >
                <option value="obligor">The paying parent</option>
                <option value="obligee">The other parent, paid back by the paying parent</option>
              </select>
            </label>
            {field("health", "Health insurance, children's part, monthly")}
            {field("dental", "Dental insurance, children's part, monthly")}
            {field("union", "Union dues, monthly")}
            {field("stateTax", "State income tax, monthly", "If another state taxes the income.")}
            {field(
              "retirement",
              "Mandatory retirement, monthly",
              "Only if the paying parent pays no Social Security tax. Enter that parent's real taxes above too.",
            )}
            {field(
              "benefits",
              "Benefits paid to the child, monthly",
              "Paid because of the paying parent's disability or old-age Social Security.",
            )}
          </div>
        </div>

        <aside className="lg:sticky lg:top-4 lg:self-start">
          <div className="rounded-lg border border-rule bg-cream p-6">
            <div role="status">
              <p className={`${kicker} text-primary`}>Monthly support</p>
              {r.gross > 0 ? (
                <p className="mt-2 font-serif text-4xl">
                  {money(r.total)}
                  <span className="text-base text-muted-foreground">/mo</span>
                </p>
              ) : (
                <p className="mt-3 text-sm text-muted-foreground">
                  Enter the paying parent's income to see the calculation.
                </p>
              )}
            </div>
            {r.gross > 0 && (
              <ol className="mt-4 divide-y divide-rule border-t border-rule text-sm">
                {steps.map((s) => (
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
            )}
            <p className="mt-4 border-t border-rule pt-4 text-xs text-muted-foreground">
              Texas has no parenting-time formula. Time with the child is one of the reasons a court
              may order a different amount (§ 154.123(b)(4)).
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
