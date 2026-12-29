/** Oregon: one scale amount on both parents' adjusted income, a reserve, and a credit for nights. */
import { useMemo, useState } from "react";
import { ReviewBanner } from "@/components/review-banner";
import {
  calculateOr,
  OR_MINIMUM,
  OR_RESERVE,
  type OrIncome,
  type OrObligation,
  type OrParent,
} from "@/lib/calc/states/or/calc";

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
  spousalIn: "",
  spousalOut: "",
  unionDues: "",
  ownCoverage: "",
  otherChildren: 0,
  benefits: "",
  childCare: "",
  covers: false,
  premium: "",
};
type Form = typeof START;
type TextKey = Exclude<keyof Form, "otherChildren" | "covers">;

const toParent = (f: Form): OrParent => ({
  gross: num(f.gross),
  spousalIn: num(f.spousalIn),
  spousalOut: num(f.spousalOut),
  unionDues: num(f.unionDues),
  ownCoverage: num(f.ownCoverage),
  otherChildren: f.otherChildren,
  benefits: num(f.benefits),
  childCare: num(f.childCare),
  covers: f.covers,
  premium: num(f.premium),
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
          Child care and health coverage
        </summary>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {field(
            "childCare",
            "Child care this parent pays, monthly",
            "Work-related, for these children, up to the state's caps.",
          )}
          {field("ownCoverage", "This parent's own health coverage, monthly")}
          <label className="text-sm font-medium">
            Does this parent cover the children?
            <select
              value={form.covers ? "yes" : "no"}
              onChange={(e) => set({ ...form, covers: e.target.value === "yes" })}
              className={box}
            >
              <option value="no">No</option>
              <option value="yes">Yes</option>
            </select>
          </label>
          {form.covers &&
            field("premium", "Cost to enroll the children, monthly", "Only what the children add.")}
        </div>
      </details>
      <details className="mt-3">
        <summary className="cursor-pointer text-sm underline decoration-rule underline-offset-2">
          Other children, spousal support, benefits
        </summary>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Count
            label="Other minor children"
            from={0}
            to={6}
            value={form.otherChildren}
            set={(otherChildren) => set({ ...form, otherChildren })}
          />
          {field("unionDues", "Union dues, monthly")}
          {field("spousalIn", "Spousal support owed to this parent, monthly")}
          {field("spousalOut", "Spousal support this parent owes, monthly")}
          {field(
            "benefits",
            "Social Security or VA benefits for these children, monthly",
            "On this parent's record, because of disability or retirement.",
          )}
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

function incomeLine(name: string, n: OrIncome): Line {
  return {
    label: `${name}, adjusted income`,
    cite: "137-050-0720, -0745",
    amount: money(n.adjusted),
    note:
      (n.otherChildren > 0 ? `${money(n.otherChildren)} came off for other children. ` : "") +
      `${money(n.available)} is left after the ${money(OR_RESERVE)} self-support reserve.`,
  };
}

function owedLine(name: string, o: OrObligation, nightsPercent: number): Line {
  const parts = [
    `${money(o.basic)} basic${o.basic < o.share ? `, down from ${money(o.share)} for the reserve` : ""}`,
    o.childCare > 0 ? `${money(o.childCare)} child care` : "",
    o.health > 0 ? `${money(o.health)} coverage` : "",
  ].filter(Boolean);
  const less = [
    `${money(o.credit)} for nights (${nightsPercent}%)`,
    o.childCarePaid > 0 ? `${money(o.childCarePaid)} child care paid` : "",
    o.premiumPaid > 0 ? `${money(o.premiumPaid)} premium paid` : "",
  ].filter(Boolean);
  return {
    label: `${name}, after credits`,
    cite: "137-050-0710, -0730",
    amount: o.net < 0 ? `−${money(-o.net)}` : money(o.net),
    note: `${parts.join(" + ")}, less ${less.join(" and ")}.`,
  };
}

export function OrCalculator() {
  const [a, setA] = useState(START);
  const [b, setB] = useState(START);
  const [children, setChildren] = useState(1);
  const [nights, setNights] = useState("0");
  const [excepted, setExcepted] = useState(false);

  const r = useMemo(
    () =>
      calculateOr({
        a: toParent(a),
        b: toParent(b),
        children,
        nightsWithA: num(nights),
        minimumExcepted: excepted,
      }),
    [a, b, children, nights, excepted],
  );
  const ready = r.combined > 0;
  const payer = r.payer === "a" ? "Parent A" : "Parent B";
  const lines: Line[] = [
    incomeLine("Parent A", r.a),
    incomeLine("Parent B", r.b),
    {
      label: `Scale amount, ${kids(children)}`,
      cite: "137-050-0725",
      amount: money(r.scale),
      note: `On ${money(r.combined)} a month together. Parent A has ${r.percentA}% of it, Parent B ${r.percentB}%.`,
    },
    owedLine("Parent A", r.forA, r.creditPercentA),
    owedLine("Parent B", r.forB, r.creditPercentB),
  ];
  if (r.payer) {
    lines.push({
      label: "Cash child support",
      cite: r.minimumApplied ? "137-050-0755" : "137-050-0710",
      amount: money(r.cash),
      note:
        [
          r.benefits > 0 ? `${money(r.benefits)} came off for the children's benefits.` : "",
          r.minimumApplied ? `Raised to the ${money(OR_MINIMUM)} presumed minimum.` : "",
        ]
          .filter(Boolean)
          .join(" ") || undefined,
    });
    if (r.cashMedical > 0)
      lines.push({
        label: "Cash medical support",
        cite: "137-050-0750",
        amount: money(r.cashMedical),
        note: r.notOrdered
          ? "A parent at or under full-time pay at the highest minimum wage is ordered to provide coverage only when it is free, so cash is owed instead."
          : r.tooDear
            ? `The coverage costs more than the ${money(r.reasonable)} the rule calls reasonable, so cash is owed instead.`
            : "Owed while the children have no private coverage. A court can leave it out for a stated reason.",
      });
  }

  return (
    <div className="text-ink">
      <ReviewBanner code="OR" />
      <div className="border-b border-rule bg-cream">
        <div className="mx-auto max-w-6xl px-6 py-6">
          <a href="/" className={`${kicker} text-muted-foreground hover:text-primary`}>
            ← All calculators
          </a>
          <p className={`mt-3 ${kicker} text-primary`}>Oregon · OAR 137-050</p>
          <h1 className="mt-2 font-serif text-3xl">Oregon child support</h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink/80">
            Oregon looks up one amount for both parents' income together, splits it by share, and
            credits each parent for their nights.{" "}
            <a href="/or/how-it-works" className={link}>
              How it works
            </a>{" "}
            ·{" "}
            <a href="/or/about" className={link}>
              About
            </a>
          </p>
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl gap-8 px-6 py-8 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Count label="Children" from={1} to={10} value={children} set={setChildren} />
            <label className="text-sm font-medium">
              Overnights a year with Parent A
              <input
                inputMode="decimal"
                value={nights}
                onChange={(e) => setNights(e.target.value)}
                className={box}
              />
              <span className="mt-1 block text-xs font-normal text-muted-foreground">
                Under a written plan or order, averaged over two years. With no plan, 0 for one
                parent and 365 for the other.
              </span>
            </label>
          </div>
          <ParentFields name="Parent A" form={a} set={setA} />
          <ParentFields name="Parent B" form={b} set={setB} />
          <label className="block border-t border-rule pt-5 text-sm font-medium">
            Does an exception to the $100 minimum fit the paying parent?
            <select
              value={excepted ? "yes" : "no"}
              onChange={(e) => setExcepted(e.target.value === "yes")}
              className={box}
            >
              <option value="no">No</option>
              <option value="yes">Yes</option>
            </select>
            <span className="mt-1 block text-xs font-normal text-muted-foreground">
              Disability benefits as the only income, certain public benefits, or incarceration.
            </span>
          </label>
        </div>

        <aside className="lg:sticky lg:top-4 lg:self-start">
          <div className="rounded-lg border border-rule bg-cream p-6">
            <div role="status">
              <p className={`${kicker} text-primary`}>Monthly support</p>
              {ready ? (
                <>
                  <p className="mt-2 font-serif text-4xl">
                    {money(r.total)}
                    <span className="text-base text-muted-foreground">/mo</span>
                  </p>
                  <p className="mt-1 text-sm font-medium text-primary">
                    {r.payer && r.total > 0
                      ? `${payer} pays ${r.payer === "a" ? "Parent B" : "Parent A"}`
                      : "No support owed"}
                  </p>
                  {r.cashMedical > 0 && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      {money(r.cash)} child support and {money(r.cashMedical)} cash medical.
                    </p>
                  )}
                  {r.overTop && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      The scale stops at $30,000 a month together. This uses the top row.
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
