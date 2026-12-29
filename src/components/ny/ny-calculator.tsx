/** New York: percentage of combined income, divided by income (CSSA). Yearly amounts. */
import { useMemo, useState } from "react";
import { ReviewBanner } from "@/components/review-banner";
import { calculateNy, nyFica, NY_FIGURES, type NyInputs } from "@/lib/calc/states/ny/calc";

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
const whole = (n: number) => "$" + n.toLocaleString("en-US");

type Parent = { gross: string; fica: string; other: string; health: string };
const EMPTY: Parent = { gross: "", fica: "", other: "", health: "" };
const toInput = (p: Parent) => ({
  gross: num(p.gross),
  fica: p.fica.trim() === "" ? null : num(p.fica),
  otherDeductions: num(p.other),
  healthInsurance: num(p.health),
});

export function NyCalculator() {
  const [a, setA] = useState(EMPTY);
  const [b, setB] = useState(EMPTY);
  const [custody, setCustody] = useState<NyInputs["custody"]>("a");
  const [children, setChildren] = useState(1);
  const [childCare, setChildCare] = useState("");
  const [above, setAbove] = useState(false);

  const r = useMemo(
    () =>
      calculateNy({
        a: toInput(a),
        b: toInput(b),
        numChildren: children,
        custody,
        childCare: num(childCare),
        includeAbove: above,
      }),
    [a, b, children, custody, childCare, above],
  );
  const ready = num(a.gross) > 0 || num(b.gross) > 0;
  const overCap = r.combined > NY_FIGURES.combinedIncomeAmount;
  const payer = r.payer === "a" ? "Parent A" : "Parent B";
  const payee = r.payer === "a" ? "Parent B" : "Parent A";
  const share = `${(r.payerShare * 100).toFixed(1)}%`;

  const field = (
    label: string,
    value: string,
    set: (s: string) => void,
    hint?: string,
    placeholder = "0",
  ) => (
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

  const parent = (name: string, p: Parent, set: (p: Parent) => void) => (
    <fieldset className="space-y-4 rounded-lg border border-rule p-4">
      <legend className="px-1 font-serif text-lg">{name}</legend>
      {field("Income before taxes", p.gross, (gross) => set({ ...p, gross }))}
      {field(
        "Social Security and Medicare tax",
        p.fica,
        (fica) => set({ ...p, fica }),
        "Leave blank to estimate it from wages.",
        num(p.gross) > 0 ? String(nyFica(num(p.gross))) : "0",
      )}
      {field(
        "Other subtractions",
        p.other,
        (other) => set({ ...p, other }),
        "New York City or Yonkers tax, maintenance paid, support paid for other children.",
      )}
      {field("Health insurance paid for the children", p.health, (health) => set({ ...p, health }))}
    </fieldset>
  );

  const lines: { label: string; cite: string; amount: string; note?: string }[] = [
    {
      label: "Combined income",
      cite: "FCA § 413(1)(b)(5), (c)(1)",
      amount: money(r.combined),
      note: `Parent A ${money(r.incomeA)}. Parent B ${money(r.incomeB)}.`,
    },
    {
      label: `${r.percent}% for ${children === 5 ? "five or more" : children} ${children === 1 ? "child" : "children"}`,
      cite: "FCA § 413(1)(b)(3), (c)(2)",
      amount: money((r.incomeUsed * r.percent) / 100),
      note: overCap && !above ? `On the first ${whole(NY_FIGURES.combinedIncomeAmount)}.` : "",
    },
    {
      label: `${payer}'s share, ${share}`,
      cite: "FCA § 413(1)(c)(2), (f)",
      amount: money(r.shareOfBasic),
    },
  ];
  if (r.lowIncome !== "none")
    lines.push({
      label: "Low-income amount",
      cite: "FCA § 413(1)(d)",
      amount: money(r.basic),
      note:
        r.lowIncome === "poverty"
          ? `The share would leave ${payer} under ${whole(NY_FIGURES.povertyLevel)}, the ${NY_FIGURES.year} poverty level for one person.`
          : `The share would leave ${payer} under the ${NY_FIGURES.year} self-support reserve, ${whole(NY_FIGURES.selfSupportReserve)}.`,
    });
  if (r.childCare > 0)
    lines.push({
      label: "Share of child care",
      cite: "FCA § 413(1)(c)(4)",
      amount: (r.addOnsIncluded ? "+ " : "") + money(r.childCare),
      note: r.addOnsIncluded ? "" : "Not included. At this income it is up to the court.",
    });
  if (r.health !== 0)
    lines.push({
      label: "Share of health insurance",
      cite: "FCA § 413(1)(c)(5)(ii)",
      amount: (r.addOnsIncluded ? (r.health > 0 ? "+ " : "− ") : "") + money(Math.abs(r.health)),
      note: r.addOnsIncluded ? "" : "Not included. At this income it is up to the court.",
    });

  return (
    <div className="text-ink">
      <ReviewBanner code="NY" />
      <div className="border-b border-rule bg-cream">
        <div className="mx-auto max-w-6xl px-6 py-6">
          <a href="/" className={`${kicker} text-muted-foreground hover:text-primary`}>
            ← All calculators
          </a>
          <p className={`mt-3 ${kicker} text-primary`}>New York · Family Court Act § 413</p>
          <h1 className="mt-2 font-serif text-3xl">New York child support</h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink/80">
            New York takes a percentage of both parents' income and divides it in proportion to what
            each earns. Enter yearly amounts.{" "}
            <a href="/ny/how-it-works" className={link}>
              How it works
            </a>{" "}
            ·{" "}
            <a href="/ny/about" className={link}>
              About
            </a>
          </p>
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl gap-8 px-6 py-8 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-medium">
              Where the children live
              <select
                value={custody}
                onChange={(e) => setCustody(e.target.value as NyInputs["custody"])}
                className={box}
              >
                <option value="a">Mostly with Parent A</option>
                <option value="b">Mostly with Parent B</option>
                <option value="equal">Equal time</option>
              </select>
            </label>
            <label className="text-sm font-medium">
              Children
              <select
                value={children}
                onChange={(e) => setChildren(Number(e.target.value))}
                className={box}
              >
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>
                    {n === 5 ? "5 or more" : n}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {parent("Parent A, yearly", a, setA)}
            {parent("Parent B, yearly", b, setB)}
          </div>
          {field(
            "Child care, yearly",
            childCare,
            setChildCare,
            `Care that lets ${payee} work or study.`,
          )}
          {overCap && (
            <label className="flex items-start gap-2 text-sm">
              <input
                type="checkbox"
                checked={above}
                onChange={(e) => setAbove(e.target.checked)}
                className="mt-1"
              />
              <span>
                Apply the percentage to all income
                <span className="block text-xs text-muted-foreground">
                  Above {whole(NY_FIGURES.combinedIncomeAmount)} of combined income, the court
                  decides (FCA § 413(1)(c)(3)).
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
                    {money(r.yearly / 12)}
                    <span className="text-base text-muted-foreground">/mo</span>
                  </p>
                  <p className="mt-1 text-sm font-medium text-primary">
                    {payer} pays {payee}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">{money(r.yearly)} a year</p>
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
                {overCap && !above && (
                  <p className="mt-3 text-xs text-muted-foreground">
                    On all income, {payer}'s share would be {money(r.shareOfAll)} a year.
                  </p>
                )}
                {custody === "equal" && (
                  <p className="mt-3 text-xs text-muted-foreground">
                    With equal time, courts treat the parent with the larger share as the one who
                    pays. Baraby v. Baraby, 250 A.D.2d 201.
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
