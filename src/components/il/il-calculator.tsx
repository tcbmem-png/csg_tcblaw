/** Illinois: the state's gross to net table, one schedule amount, and shared care under the 2026 or 2027 rule. */
import { useMemo, useState } from "react";
import { ReviewBanner } from "@/components/review-banner";
import { calculateIl, type IlParent } from "@/lib/calc/states/il/calc";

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
  insurance: "",
  childCare: "",
  otherChildren: 0,
  net: "",
  maintenanceReceived: "",
  maintenancePaid: "",
  otherOrders: "",
  otherOrderChildren: 0,
  oldMaintenance: false,
};
type Form = typeof START;
type Amount = Exclude<keyof Form, "otherChildren" | "otherOrderChildren" | "oldMaintenance">;

const toParent = (f: Form): IlParent => ({
  gross: num(f.gross),
  insurance: num(f.insurance),
  childCare: num(f.childCare),
  net: f.net.trim() === "" ? undefined : num(f.net),
  maintenanceReceived: num(f.maintenanceReceived),
  maintenancePaid: num(f.maintenancePaid),
  otherOrders: num(f.otherOrders),
  otherChildren: f.otherChildren,
  otherOrderChildren: f.otherOrderChildren,
  oldMaintenance: f.oldMaintenance,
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
        {field("gross", "Gross monthly income", "Before taxes, from every source.")}
        {field(
          "insurance",
          "The children's health insurance, monthly",
          "Only the part for these children.",
        )}
        {field("childCare", "Child care this parent pays, monthly", "After any tax credit.")}
        <Count
          label="Other children this parent supports without an order"
          from={0}
          to={6}
          value={form.otherChildren}
          set={(otherChildren) => set({ ...form, otherChildren })}
        />
      </div>
      <details className="mt-4">
        <summary className="cursor-pointer text-sm underline decoration-rule underline-offset-2">
          Maintenance, other orders and your own tax figure
        </summary>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {field("maintenanceReceived", "Maintenance received, monthly")}
          {field("maintenancePaid", "Maintenance paid, monthly")}
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.oldMaintenance}
              onChange={(e) => set({ ...form, oldMaintenance: e.target.checked })}
            />
            Ordered before 2019 and taxed the old way
          </label>
          {field("otherOrders", "Support paid by order for other children")}
          <Count
            label="Children covered by those orders"
            from={0}
            to={6}
            value={form.otherOrderChildren}
            set={(otherOrderChildren) => set({ ...form, otherOrderChildren })}
          />
          {field("net", "Net monthly income, if known", "Replaces the state's table.")}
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
export function IlCalculator() {
  const [a, setA] = useState(START);
  const [b, setB] = useState(START);
  const [children, setChildren] = useState(1);
  const [nightsB, setNightsB] = useState("");
  const [rules, setRules] = useState<2026 | 2027>(2027);

  const r = useMemo(
    () =>
      calculateIl({
        a: toParent(a),
        b: toParent(b),
        children,
        nightsA: 365 - Math.min(365, num(nightsB)),
        rules,
      }),
    [a, b, children, nightsB, rules],
  );
  const ready = num(a.gross) + num(b.gross) + num(a.net) + num(b.net) > 0;
  const me = r.payer;
  const who = name(me);

  const lines: Line[] = [
    {
      label: "Both parents' net income",
      cite: "§ 505(a)(3)(B)",
      amount: money(r.combined),
      note: `Parent A ${money(r.parents.a.net)} (${pct(r.share.a * 100)}), Parent B ${money(r.parents.b.net)} (${pct(r.share.b * 100)}).`,
    },
    {
      label: `The schedule amount for ${kids(children)}`,
      cite: "§ 505(a)(1.5)",
      amount: money(r.basic),
    },
  ];
  if (r.minimum)
    lines.push({
      label: "Low income order",
      cite: r.flow > 0 ? "§ 505(a)(3.3a)" : "§ 505(a)(3.3b)",
      amount: money(r.flow),
      note:
        r.flow > 0
          ? `${name(r.away)}'s gross income is no more than ${money(r.floor)} a month, so it is $40 a child, up to $120.`
          : `${name(r.away)} has no income, so the order starts at zero.`,
    });
  else if (r.shared) {
    lines.push({
      label: "Shared care: the schedule amount times 1.5",
      cite: "§ 505(a)(3.8)",
      amount: money(r.basic * 1.5),
      note: `For ${r.nights.a} and ${r.nights.b} overnights, Parent A owes ${money(r.own.a)} and Parent B owes ${money(r.own.b)}.${r.raise ? ` ${name(r.away)}'s side is raised ${r.raise}% for having fewer than 146.` : ""}`,
    });
    lines.push({
      label: "The difference",
      cite: "§ 505(a)(3.8)",
      amount: money(Math.abs(r.flow)),
      note: r.capped
        ? `Held at the basic amount. Without that limit: ${money(r.capped)}.`
        : undefined,
    });
  } else
    lines.push({
      label: `${name(r.away)}'s share`,
      cite: "§ 505(a)(1.5)(D)",
      amount: money(r.flow),
    });
  if (r.premium > 0)
    lines.push({
      label: r.insuranceApplies
        ? `${name(r.insurance >= 0 ? r.away : r.home)}'s part of the other parent's premium`
        : "The children's health insurance",
      cite: "§ 505(a)(4)",
      amount: money(Math.abs(r.insurance)),
      note: r.insuranceApplies
        ? undefined
        : "Not split. The state's calculator leaves it out when either parent nets $1,768.90 a month or less.",
    });

  return (
    <div className="text-ink">
      <ReviewBanner code="IL" />
      <div className="border-b border-rule bg-cream">
        <div className="mx-auto max-w-6xl px-6 py-6">
          <a href="/" className={`${kicker} text-muted-foreground hover:text-primary`}>
            ← All calculators
          </a>
          <p className={`mt-3 ${kicker} text-primary`}>Illinois · 750 ILCS 5/505</p>
          <h1 className="mt-2 font-serif text-3xl">Illinois child support</h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink/80">
            Illinois looks up one amount for both parents&apos; net income and splits it by share.
            On January 1, 2027 the shared care rule starts at 110 overnights a year instead of 146.{" "}
            <a href="/il/how-it-works" className={link}>
              How it works
            </a>{" "}
            ·{" "}
            <a href="/il/about" className={link}>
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
              Overnights a year with Parent B
              <input
                inputMode="numeric"
                value={nightsB}
                onChange={(e) => setNightsB(e.target.value)}
                placeholder="0"
                className={box}
              />
              <span className="mt-1 block text-xs font-normal text-muted-foreground">
                The rest are with Parent A.
              </span>
            </label>
            <label className="text-sm font-medium">
              Rules in force
              <select
                value={rules}
                onChange={(e) => setRules(e.target.value === "2026" ? 2026 : 2027)}
                className={box}
              >
                <option value={2027}>From January 1, 2027</option>
                <option value={2026}>Through December 31, 2026</option>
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
                  {r.care > 0 && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      Child care is not in this number. The court may divide it by share: Parent A{" "}
                      {money(r.careShare.a)}, Parent B {money(r.careShare.b)} (§ 505(a)(3.7)).
                    </p>
                  )}
                  {r.courtOnly && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      At incomes this low the state&apos;s calculator gives no number and leaves it
                      to the court.
                    </p>
                  )}
                  {r.aboveNet && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      The schedule stops at $27,375 a month net together. The court may go higher (§
                      505(a)(3.5)).
                    </p>
                  )}
                  {r.aboveGross && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      The state&apos;s net table stops at $30,025 gross. Past it this page carries
                      on at the last rate. If you know the net figure, enter it.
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
