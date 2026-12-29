/** Alaska: percentage of adjusted annual income, Civil Rule 90.3. Yearly amounts. */
import { useMemo, useState } from "react";
import { ReviewBanner } from "@/components/review-banner";
import {
  AK_INCOME_LIMIT,
  AK_MINIMUM,
  AK_SHARED_MIN,
  calculateAk,
  type AkIncome,
  type AkParentInput,
} from "@/lib/calc/states/ak/calc";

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
const pct = (n: number) => `${Math.round(n * 100) / 100}%`;

type Fields = Record<keyof AkParentInput, string>;
const MORE: { key: keyof AkParentInput; label: string; hint?: string }[] = [
  { key: "retirementMandatory", label: "Required retirement contributions" },
  {
    key: "retirementVoluntary",
    label: "Voluntary retirement contributions",
    hint: "With required ones, up to 7.5% of income counts.",
  },
  {
    key: "priorSupport",
    label: "Support for prior children or a former spouse",
  },
  { key: "childCare", label: "Work-related child care for these children" },
  {
    key: "ownHealthInsurance",
    label: "Own health insurance",
    hint: "For the parent only. Up to 10% of income counts.",
  },
  {
    key: "lifeInsurance",
    label: "Life insurance naming the children or other parent",
    hint: "Up to $1,200 counts.",
  },
];
const EMPTY: Fields = {
  gross: "",
  taxesAndDues: "",
  retirementMandatory: "",
  retirementVoluntary: "",
  priorSupport: "",
  childCare: "",
  ownHealthInsurance: "",
  lifeInsurance: "",
  childrenHealthInsurance: "",
};
const toInput = (f: Fields) =>
  Object.fromEntries(Object.entries(f).map(([k, v]) => [k, num(v)])) as unknown as AkParentInput;

type Custody = "a" | "b" | "shared" | "mixed";
const COUNTS = Array.from({ length: 11 }, (_, i) => i);

export function AkCalculator() {
  const [a, setA] = useState(EMPTY);
  const [b, setB] = useState(EMPTY);
  const [custody, setCustody] = useState<Custody>("a");
  const [children, setChildren] = useState(1);
  const [mixed, setMixed] = useState({ withA: 1, withB: 1, shared: 0 });
  const [time, setTime] = useState("50");

  const { withA, withB, shared } =
    custody === "mixed"
      ? mixed
      : {
          withA: custody === "a" ? children : 0,
          withB: custody === "b" ? children : 0,
          shared: custody === "shared" ? children : 0,
        };
  const timeA = num(time);
  const badTime = shared > 0 && (timeA < AK_SHARED_MIN || timeA > 100 - AK_SHARED_MIN);
  const none = withA + withB + shared === 0;
  const needA = withB + shared > 0;
  const needB = withA + shared > 0;

  const r = useMemo(
    () =>
      calculateAk({ a: toInput(a), b: toInput(b), withA, withB, shared, sharedPercentA: timeA }),
    [a, b, withA, withB, shared, timeA],
  );
  const ready = !none && ((needA && num(a.gross) > 0) || (needB && num(b.gross) > 0));

  const field = (label: string, value: string, set: (s: string) => void, hint?: string) => (
    <label className="block text-sm font-medium">
      {label}
      <input
        inputMode="decimal"
        value={value}
        placeholder="0"
        onChange={(e) => set(e.target.value)}
        className={box}
      />
      {hint && <span className="mt-1 block text-xs font-normal text-muted-foreground">{hint}</span>}
    </label>
  );

  const parent = (name: string, f: Fields, set: (f: Fields) => void, owes: boolean) => (
    <fieldset className="space-y-4 rounded-lg border border-rule p-4">
      <legend className="px-1 font-serif text-lg">{name}, yearly</legend>
      {owes && (
        <>
          {field(
            "Income from all sources",
            f.gross,
            (gross) => set({ ...f, gross }),
            "Include the Permanent Fund dividend.",
          )}
          {field(
            "Taxes and union dues",
            f.taxesAndDues,
            (taxesAndDues) => set({ ...f, taxesAndDues }),
            "Income tax, Social Security, Medicare, state unemployment tax, required dues.",
          )}
          <details className="rounded border border-rule px-3 py-2">
            <summary className="cursor-pointer text-sm font-medium">Other deductions</summary>
            <div className="mt-3 space-y-4 pb-2">
              {MORE.map((m) => (
                <div key={m.key}>
                  {field(m.label, f[m.key], (v) => set({ ...f, [m.key]: v }), m.hint)}
                </div>
              ))}
            </div>
          </details>
        </>
      )}
      {field(
        "Health insurance paid for the children",
        f.childrenHealthInsurance,
        (childrenHealthInsurance) => set({ ...f, childrenHealthInsurance }),
      )}
    </fieldset>
  );

  const lines: { label: string; cite: string; amount: string; note?: string }[] = [];
  const incomeLine = (name: string, i: AkIncome) =>
    lines.push({
      label: `${name}'s adjusted income`,
      cite: i.lowIncome
        ? "Rule 90.3(a)(5)"
        : i.capped
          ? "Rule 90.3(a)(1), (c)(2)"
          : "Rule 90.3(a)(1)",
      amount: money(i.adjusted),
      note: i.lowIncome
        ? "Total income minus $7,500, because income is $30,000 or less."
        : i.capped
          ? `Held to $${AK_INCOME_LIMIT.toLocaleString("en-US")}. A court may order more.`
          : `${money(i.gross)} minus ${money(i.deductions)}.`,
    });
  if (needA) incomeLine("Parent A", r.a);
  if (needB) incomeLine("Parent B", r.b);
  const primaryLine = (name: string, n: number, rate: number, amount: number) =>
    lines.push({
      label: `${name}: ${pct(rate)} for ${n} ${n === 1 ? "child" : "children"}`,
      cite: r.custody === "hybrid" ? "Rule 90.3(b)(3)" : "Rule 90.3(a)(2)",
      amount: money(amount),
      note: amount === AK_MINIMUM ? "The $50 a month minimum (Rule 90.3(c)(3))." : "",
    });
  if (withB > 0) primaryLine("Parent A", withB, r.ratePrimaryA, r.primaryA);
  if (withA > 0) primaryLine("Parent B", withA, r.ratePrimaryB, r.primaryB);
  if (r.shared) {
    const s = r.shared;
    lines.push({
      label: `Shared ${shared === 1 ? "child" : "children"}: Parent A`,
      cite: "Rule 90.3(b)(1)(A), (B)",
      amount: money(s.netA),
      note: `${money(s.fullA)} times ${pct(100 - timeA)}, the time with Parent B.`,
    });
    lines.push({
      label: `Shared ${shared === 1 ? "child" : "children"}: Parent B`,
      cite: "Rule 90.3(b)(1)(A), (B)",
      amount: money(s.netB),
      note: `${money(s.fullB)} times ${pct(timeA)}, the time with Parent A.`,
    });
    lines.push({
      label: s.owedByB > 0 ? "Parent B owes" : "Parent A owes",
      cite: "Rule 90.3(b)(1)(C)",
      amount: money(Math.max(s.owedByA, s.owedByB)),
      note: s.limited ? "Held to the amount under primary custody." : "The difference, times 1.5.",
    });
  }
  if (r.healthFromA !== 0)
    lines.push({
      label: "Half the children's insurance",
      cite: "Rule 90.3(d)(1)(B)",
      amount: money(Math.abs(r.healthFromA)),
      note: `Owed by ${r.healthFromA > 0 ? "Parent A" : "Parent B"}.`,
    });

  return (
    <div className="text-ink">
      <ReviewBanner code="AK" />
      <div className="border-b border-rule bg-cream">
        <div className="mx-auto max-w-6xl px-6 py-6">
          <a href="/" className={`${kicker} text-muted-foreground hover:text-primary`}>
            ← All calculators
          </a>
          <p className={`mt-3 ${kicker} text-primary`}>Alaska · Civil Rule 90.3</p>
          <h1 className="mt-2 font-serif text-3xl">Alaska child support</h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink/80">
            Alaska takes a percentage of the paying parent's income after deductions. When custody
            is shared, both incomes and the time with each parent count. Enter yearly amounts.{" "}
            <a href="/ak/how-it-works" className={link}>
              How it works
            </a>{" "}
            ·{" "}
            <a href="/ak/about" className={link}>
              About
            </a>
          </p>
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl gap-8 px-6 py-8 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-medium">
              Physical custody
              <select
                value={custody}
                onChange={(e) => setCustody(e.target.value as Custody)}
                className={box}
              >
                <option value="a">Primary with Parent A</option>
                <option value="b">Primary with Parent B</option>
                <option value="shared">Shared, 30% or more with each</option>
                <option value="mixed">Different for different children</option>
              </select>
            </label>
            {custody !== "mixed" && (
              <label className="text-sm font-medium">
                Children
                <select
                  value={children}
                  onChange={(e) => setChildren(Number(e.target.value))}
                  className={box}
                >
                  {COUNTS.slice(1).map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </select>
              </label>
            )}
          </div>
          {custody === "mixed" && (
            <div className="grid gap-4 sm:grid-cols-3">
              {(
                [
                  ["withA", "Primary with Parent A"],
                  ["withB", "Primary with Parent B"],
                  ["shared", "Shared"],
                ] as const
              ).map(([key, label]) => (
                <label key={key} className="text-sm font-medium">
                  {label}
                  <select
                    value={mixed[key]}
                    onChange={(e) => setMixed((m) => ({ ...m, [key]: Number(e.target.value) }))}
                    className={box}
                  >
                    {COUNTS.map((n) => (
                      <option key={n}>{n}</option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
          )}
          {shared > 0 &&
            field(
              "Percent of the year with Parent A",
              time,
              setTime,
              "30 to 70 for shared custody. 110 overnights is 30%.",
            )}
          <div className="grid gap-4 sm:grid-cols-2">
            {parent("Parent A", a, setA, needA)}
            {parent("Parent B", b, setB, needB)}
          </div>
        </div>

        <aside className="lg:sticky lg:top-4 lg:self-start">
          <div className="rounded-lg border border-rule bg-cream p-6">
            <div role="status">
              <p className={`${kicker} text-primary`}>Monthly support</p>
              {badTime ? (
                <p className="mt-3 text-sm">
                  Shared custody means 30 to 70 percent of the year with each parent. Outside that,
                  choose primary custody.
                </p>
              ) : ready ? (
                <>
                  <p className="mt-2 font-serif text-4xl">
                    {money(Math.abs(r.netFromA) / 12)}
                    <span className="text-base text-muted-foreground">/mo</span>
                  </p>
                  <p className="mt-1 text-sm font-medium text-primary">
                    {r.netFromA > 0
                      ? "Parent A pays Parent B"
                      : r.netFromA < 0
                        ? "Parent B pays Parent A"
                        : "No support owed"}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {money(Math.abs(r.netFromA))} a year
                  </p>
                </>
              ) : (
                <p className="mt-3 text-sm text-muted-foreground">
                  Enter income to see the calculation.
                </p>
              )}
            </div>
            {ready && !badTime && (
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
                {(r.custody === "divided" || r.custody === "hybrid") && (
                  <p className="mt-3 text-xs text-muted-foreground">
                    With this kind of custody the court must also consider whether to vary the
                    amount.
                  </p>
                )}
              </>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
