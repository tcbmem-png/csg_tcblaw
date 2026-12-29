/** Minnesota: the guideline on both parents' income, split by share and by overnights. */
import { useMemo, useState } from "react";
import { ReviewBanner } from "@/components/review-banner";
import {
  calculateMn,
  MN_MINIMUM,
  MN_RESERVE,
  type MnIncome,
  type MnObligation,
  type MnParent,
  type MnSituation,
} from "@/lib/calc/states/mn/calc";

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
  benefits: "",
  maintenance: "",
  otherSupport: "",
  otherChildren: 0,
  situation: "none" as MnSituation,
};
type Form = typeof START;
type TextKey = "gross" | "benefits" | "maintenance" | "otherSupport";
type Who = "a" | "b";

const toParent = (f: Form): MnParent => ({
  gross: num(f.gross),
  benefits: num(f.benefits),
  maintenance: num(f.maintenance),
  otherSupport: num(f.otherSupport),
  otherChildren: f.otherChildren,
  situation: f.situation,
});

function Count({
  label,
  value,
  set,
  from,
  to,
}: {
  label: string;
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
    </label>
  );
}

function Money({
  label,
  hint,
  value,
  set,
}: {
  label: string;
  hint?: string;
  value: string;
  set: (s: string) => void;
}) {
  return (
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
}

function PaidBy({ label, value, set }: { label: string; value: Who; set: (w: Who) => void }) {
  return (
    <label className="text-sm font-medium">
      {label}
      <select value={value} onChange={(e) => set(e.target.value as Who)} className={box}>
        <option value="a">Parent A</option>
        <option value="b">Parent B</option>
      </select>
    </label>
  );
}

function ParentFields({ name, form, set }: { name: string; form: Form; set: (f: Form) => void }) {
  const field = (key: TextKey, label: string, hint?: string) => (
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
      {field("gross", "Gross monthly income", "Before taxes, from every source.")}
      <details className="mt-4">
        <summary className="cursor-pointer text-sm underline decoration-rule underline-offset-2">
          Other children, other support, benefits
        </summary>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Count
            label="Other children, no support order"
            from={0}
            to={6}
            value={form.otherChildren}
            set={(otherChildren) => set({ ...form, otherChildren })}
          />
          {field("otherSupport", "Child support ordered for other children, monthly")}
          {field("maintenance", "Spousal maintenance ordered, monthly", "In this case or another.")}
          {field(
            "benefits",
            "Social Security or VA benefits for these children, monthly",
            "On this parent's record, paid to the other parent.",
          )}
          <label className="text-sm font-medium">
            Any of these?
            <select
              value={form.situation}
              onChange={(e) => set({ ...form, situation: e.target.value as MnSituation })}
              className={box}
            >
              <option value="none">None</option>
              <option value="assistance">Gets GA, SSI, TANF or MFIP</option>
              <option value="incarcerated">In jail or prison</option>
            </select>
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

function incomeLine(name: string, n: MnIncome): Line {
  const less = [
    n.otherSupport > 0 ? `${money(n.otherSupport)} support for other children` : "",
    n.otherChildren > 0 ? `${money(n.otherChildren)} for other children with no order` : "",
  ].filter(Boolean);
  return {
    label: `${name}, income for support`,
    cite: "§§ 518A.29, 518A.33",
    amount: money(n.pics),
    note: less.length ? `${money(n.gross)} less ${less.join(" and ")}.` : undefined,
  };
}

function owedLines(name: string, o: MnObligation, minimum: number): Line[] {
  if (o.guideline === 0 && o.total === 0) return [];
  const parts = [
    o.basic > 0 ? `${money(o.basic)} basic` : "",
    o.childCare > 0 ? `${money(o.childCare)} child care` : "",
    o.medical > 0 ? `${money(o.medical)} medical` : "",
  ].filter(Boolean);
  const notes = [
    o.childCare > 0 || o.medical > 0 ? `${parts.join(", ")}.` : "",
    o.benefits > 0 ? `${money(o.benefits)} comes off for the children's benefits.` : "",
    o.limit === "minimum" && o.basic === minimum
      ? "The minimum. Little or nothing is left after the self-support reserve."
      : o.limit === "minimum"
        ? "Little or nothing is left after the self-support reserve, so child care and medical come off."
        : "",
    o.limit === "reduced"
      ? `Down from ${money(o.guideline - o.benefits)}. ${money(o.available)} is left after the ${money(MN_RESERVE)} self-support reserve.`
      : "",
  ].filter(Boolean);
  return [
    {
      label: `${name} owes`,
      cite: o.limit === "none" ? "§ 518A.34" : "§ 518A.42",
      amount: money(o.total),
      note: notes.join(" ") || undefined,
    },
  ];
}

export function MnCalculator() {
  const [a, setA] = useState(START);
  const [b, setB] = useState(START);
  const [children, setChildren] = useState(1);
  const [nights, setNights] = useState("0");
  const [care, setCare] = useState({ cost: "", children: 1, by: "b" as Who, copayment: "" });
  const [health, setHealth] = useState({ type: "private", cost: "", by: "b" as Who });

  const r = useMemo(
    () =>
      calculateMn({
        a: toParent(a),
        b: toParent(b),
        children,
        nightsWithA: num(nights),
        childCare: num(care.cost),
        childrenInCare: Math.min(children, care.children),
        childCarePaidBy: care.by,
        copayment: care.copayment.trim() ? num(care.copayment) : undefined,
        insurance: health.type === "private" ? num(health.cost) : 0,
        insurancePaidBy: health.by,
        publicCoverage: health.type === "public",
      }),
    [a, b, children, nights, care, health],
  );
  const ready = r.combined > 0;
  const payer = r.payer === "a" ? "Parent A" : "Parent B";
  const both = r.owedByA.total > 0 && r.owedByB.total > 0;
  const share = r.percentA;
  const minimum = MN_MINIMUM[children - 1];
  const lines: Line[] = [
    incomeLine("Parent A", r.a),
    incomeLine("Parent B", r.b),
    {
      label: `Guideline amount, ${kids(children)}`,
      cite: "§ 518A.35",
      amount: money(r.schedule),
      note: `On ${money(r.combined)} a month together. Parent A has ${share}% of it, Parent B ${100 - share}%.`,
    },
    {
      label: r.basicPayer
        ? `Basic support, ${r.basicPayer === "a" ? "Parent A to Parent B" : "Parent B to Parent A"}`
        : "Basic support",
      cite: "§ 518A.36",
      amount: money(r.basic),
      note: `Each parent's share is ${money(r.shareA)} and ${money(r.shareB)}, then adjusted for overnights.`,
    },
  ];
  if (r.credits)
    lines.push({
      label: "Child care tax credits",
      cite: "§ 518A.40, subd. 1",
      amount: money(r.credits.federal + r.credits.state),
      note: "Estimated from the state's tables. They come off the cost before it is split.",
    });
  lines.push(
    ...owedLines("Parent A", r.owedByA, minimum),
    ...owedLines("Parent B", r.owedByB, minimum),
  );

  return (
    <div className="text-ink">
      <ReviewBanner code="MN" />
      <div className="border-b border-rule bg-cream">
        <div className="mx-auto max-w-6xl px-6 py-6">
          <a href="/" className={`${kicker} text-muted-foreground hover:text-primary`}>
            ← All calculators
          </a>
          <p className={`mt-3 ${kicker} text-primary`}>Minnesota · Minn. Stat. ch. 518A</p>
          <h1 className="mt-2 font-serif text-3xl">Minnesota child support</h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink/80">
            Minnesota looks up one amount for both parents' income together, and splits it by share
            and by overnights.{" "}
            <a href="/mn/how-it-works" className={link}>
              How it works
            </a>{" "}
            ·{" "}
            <a href="/mn/about" className={link}>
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
              Overnights a year with Parent A
              <input
                inputMode="decimal"
                value={nights}
                onChange={(e) => setNights(e.target.value)}
                className={box}
              />
              <span className="mt-1 block text-xs font-normal text-muted-foreground">
                Under a court order. With no order, 0 for one parent and 365 for the other.
              </span>
            </label>
          </div>
          <ParentFields name="Parent A" form={a} set={setA} />
          <ParentFields name="Parent B" form={b} set={setB} />
          <details className="border-t border-rule pt-5">
            <summary className="cursor-pointer text-sm underline decoration-rule underline-offset-2">
              Child care and health coverage
            </summary>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Money
                label="Child care, monthly"
                hint="For work or school. The full cost, before any credit."
                value={care.cost}
                set={(cost) => setCare({ ...care, cost })}
              />
              <PaidBy
                label="Child care is paid by"
                value={care.by}
                set={(by) => setCare({ ...care, by })}
              />
              <Count
                label="Children in care"
                from={1}
                to={children}
                value={Math.min(children, care.children)}
                set={(n) => setCare({ ...care, children: n })}
              />
              <Money
                label="Copayment limit, monthly"
                hint="Only with child care assistance: the other parent's sliding fee copayment, from the county."
                value={care.copayment}
                set={(copayment) => setCare({ ...care, copayment })}
              />
              <label className="text-sm font-medium">
                Children's health coverage
                <select
                  value={health.type}
                  onChange={(e) => setHealth({ ...health, type: e.target.value })}
                  className={box}
                >
                  <option value="private">Private, or none</option>
                  <option value="public">Medical Assistance or other public</option>
                </select>
              </label>
              {health.type === "private" && (
                <>
                  <Money
                    label="Health and dental premiums, monthly"
                    hint="For these children only."
                    value={health.cost}
                    set={(cost) => setHealth({ ...health, cost })}
                  />
                  <PaidBy
                    label="Premiums are paid by"
                    value={health.by}
                    set={(by) => setHealth({ ...health, by })}
                  />
                </>
              )}
            </div>
          </details>
        </div>

        <aside className="lg:sticky lg:top-4 lg:self-start">
          <div className="rounded-lg border border-rule bg-cream p-6">
            <div role="status">
              <p className={`${kicker} text-primary`}>Monthly support</p>
              {ready ? (
                <>
                  <p className="mt-2 font-serif text-4xl">
                    {money(r.support)}
                    <span className="text-base text-muted-foreground">/mo</span>
                  </p>
                  <p className="mt-1 text-sm font-medium text-primary">
                    {r.payer === "a" && r.support > 0
                      ? "Parent A pays Parent B"
                      : r.payer === "b" && r.support > 0
                        ? "Parent B pays Parent A"
                        : "No support owed"}
                  </p>
                  {both && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      Each parent owes the other something. This is the difference.
                    </p>
                  )}
                  {r.overTop && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      The guideline stops at $20,000 a month together. A court can go above it only
                      for a child's disability or other special need.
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
