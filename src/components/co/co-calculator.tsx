/** Colorado: gross income combined, one schedule, a credit for every overnight, self-support reserve. */
import { useMemo, useState } from "react";
import { ReviewBanner } from "@/components/review-banner";
import { calculateCo, type CoParent } from "@/lib/calc/states/co/calc";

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
  childCare: "",
  health: "",
  medical: "",
  otherSupport: "",
  otherChildren: 0,
  maintenanceReceived: "",
  maintenancePaid: "",
};
type Form = typeof START;
type Amount = Exclude<keyof Form, "otherChildren">;

const toParent = (f: Form): CoParent => ({
  gross: num(f.gross),
  childCare: num(f.childCare),
  health: num(f.health),
  medical: num(f.medical),
  otherSupport: num(f.otherSupport),
  maintenanceReceived: num(f.maintenanceReceived),
  maintenancePaid: num(f.maintenancePaid),
  otherChildren: f.otherChildren,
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
        {field("gross", "Gross monthly income", "Before taxes.")}
        {field(
          "childCare",
          "Child care this parent pays",
          "For work or school, after tax credits.",
        )}
        {field("health", "Children's health insurance this parent pays", "The children's part.")}
      </div>
      <details className="mt-4">
        <summary className="cursor-pointer text-sm underline decoration-rule underline-offset-2">
          Medical costs, other children and maintenance
        </summary>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {field("medical", "Medical and other agreed costs", "Uninsured, and paid each month.")}
          <Count
            label="Other children at home"
            from={0}
            to={6}
            value={form.otherChildren}
            set={(otherChildren) => set({ ...form, otherChildren })}
          />
          {field("otherSupport", "Child support paid for others", "Already ordered and paid.")}
          {field(
            "maintenancePaid",
            "Maintenance paid to someone else",
            "Not the other parent here.",
          )}
          {field(
            "maintenanceReceived",
            "Maintenance from someone else",
            "Not the other parent here.",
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
type Who = "a" | "b";
const name = (w: Who) => (w === "a" ? "Parent A" : "Parent B");
const other = (w: Who): Who => (w === "a" ? "b" : "a");
const pct = (n: number) => `${n.toFixed(1)}%`;
export function CoCalculator() {
  const [a, setA] = useState(START);
  const [b, setB] = useState(START);
  const [children, setChildren] = useState(1);
  const [nights, setNights] = useState("73");
  const [maintenance, setMaintenance] = useState("");
  const [maintenancePayer, setMaintenancePayer] = useState<"a" | "b">("b");

  const r = useMemo(
    () =>
      calculateCo({
        a: toParent(a),
        b: toParent(b),
        children,
        nightsB: num(nights),
        maintenance: num(maintenance),
        maintenancePayer,
      }),
    [a, b, children, nights, maintenance, maintenancePayer],
  );
  const ready = num(a.gross) + num(b.gross) > 0;
  const me = r.payer;
  const who = name(me);

  const lines: Line[] = [
    {
      label: "Both parents' adjusted income",
      cite: "Line 2",
      amount: money(r.combined),
      note: `Parent A ${money(r.income.a)} (${pct(r.share.a * 100)}), Parent B ${money(r.income.b)} (${pct(r.share.b * 100)}).`,
    },
    {
      label: "Schedule amount",
      cite: "Line 4",
      amount: money(r.basic),
      note: r.high ? "The schedule stops at $40,000. The court decides above it." : undefined,
    },
    {
      label: `${name(me)}'s share`,
      cite: "Line 5",
      amount: money(r.share[me] * r.basic),
    },
  ];
  if (r.nights[me] > 0)
    lines.push({
      label: `Credit for ${name(me)}'s ${r.nights[me]} overnights`,
      cite: "Line 5c",
      amount: `-${money(r.credit[me] * r.basic)}`,
      note: `${pct(r.credit[me] * 100)} of the schedule amount.`,
    });
  if (r.lowered && !r.least)
    lines.push({
      label: "Lowered for the self-support reserve",
      cite: "Line 7",
      amount: money(r.owed[me]),
      note: `The reserve is ${money(r.reserve)} a month, 29 hours a week at minimum wage.`,
    });
  if (r.allCosts > 0 && !r.least)
    lines.push({
      label: `${name(me)}'s share of costs, less what they pay`,
      cite: "Lines 8 to 11",
      amount: `${r.costShift < 0 ? "-" : ""}${money(Math.abs(r.costShift))}`,
    });
  if (r.capped && r.cap !== undefined)
    lines.push({
      label: `Limit: ${(r.capRate ?? 0) * 100}% of ${name(me)}'s income`,
      cite: r.capRate === 0.1 ? "§ (7)(a)(III)(C)" : "§ (7)(a)(IV)",
      amount: money(r.cap),
    });

  return (
    <div className="text-ink">
      <ReviewBanner code="CO" />
      <div className="border-b border-rule bg-cream">
        <div className="mx-auto max-w-6xl px-6 py-6">
          <a href="/" className={`${kicker} text-muted-foreground hover:text-primary`}>
            ← All calculators
          </a>
          <p className={`mt-3 ${kicker} text-primary`}>Colorado · C.R.S. § 14-10-115</p>
          <h1 className="mt-2 font-serif text-3xl">Colorado child support</h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink/80">
            Colorado&apos;s rules changed March 1, 2026. Every overnight now counts, and the paying
            parent keeps enough to live on first.{" "}
            <a href="/co/how-it-works" className={link}>
              How it works
            </a>{" "}
            ·{" "}
            <a href="/co/about" className={link}>
              About
            </a>
          </p>
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl gap-8 px-6 py-8 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Count label="Children" from={1} to={6} value={children} set={setChildren} />
            <Money
              label="Overnights a year with Parent B"
              hint="If the children differ, use the average."
              value={nights}
              set={setNights}
            />
            <Money
              label="Maintenance between these parents"
              hint="Monthly, not taxed. Leave blank if none."
              value={maintenance}
              set={setMaintenance}
            />
            <label className="block text-sm font-medium">
              Who pays the maintenance
              <select
                value={maintenancePayer}
                onChange={(e) => setMaintenancePayer(e.target.value as "a" | "b")}
                className={box}
              >
                <option value="b">Parent B</option>
                <option value="a">Parent A</option>
              </select>
            </label>
          </div>
          <ParentFields name="Parent A" form={a} set={setA} />
          <ParentFields name="Parent B" form={b} set={setB} />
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
                    {money(r.support)}
                    <span className="text-base text-muted-foreground">/month</span>
                  </p>
                  <p className="mt-1 text-sm font-medium text-primary">
                    {r.support > 0 ? `${who} pays ${name(other(me))}` : "No support owed"}
                  </p>
                  {r.least && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      {name(me)} has $650 a month or less, so the order is $10, or less if
                      overnights bring it under $10.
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
