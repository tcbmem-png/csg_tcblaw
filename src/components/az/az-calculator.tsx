/** Arizona: one schedule on both parents' income, less a set part of it for parenting time. */
import { useMemo, useState } from "react";
import { ReviewBanner } from "@/components/review-banner";
import {
  AZ_MINIMUM_WAGE,
  AZ_RESERVE,
  calculateAz,
  type AzInputs,
  type AzParent,
  type AzShare,
} from "@/lib/calc/states/az/calc";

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
  income: "",
  maintenancePaid: "",
  maintenanceReceived: "",
  support: "",
  otherChildren: 0,
  insurance: "",
  childCare: "",
  extra: "",
};
type Form = typeof START;
type TextKey = Exclude<keyof Form, "otherChildren">;

const toParent = (f: Form): AzParent => ({
  income: num(f.income),
  maintenancePaid: num(f.maintenancePaid),
  maintenanceReceived: num(f.maintenanceReceived),
  support: num(f.support),
  otherChildren: f.otherChildren,
  insurance: num(f.insurance),
  childCare: num(f.childCare),
  extra: num(f.extra),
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
      {field("income", "Monthly income", "Before taxes and deductions.")}
      <details className="mt-4">
        <summary className="cursor-pointer text-sm underline decoration-rule underline-offset-2">
          Costs paid for the children
        </summary>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {field(
            "insurance",
            "Health insurance, monthly",
            "The children's part. Dental, vision too.",
          )}
          {field("childCare", "Child care, monthly")}
          {field("extra", "Schooling or special needs, monthly", "If agreed or ordered.")}
        </div>
      </details>
      <details className="mt-3">
        <summary className="cursor-pointer text-sm underline decoration-rule underline-offset-2">
          Maintenance, other children
        </summary>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {field("maintenancePaid", "Spousal maintenance paid, monthly", "Court ordered.")}
          {field("maintenanceReceived", "Spousal maintenance received, monthly")}
          {field("support", "Child support paid for other children, monthly", "Court ordered.")}
          <Count
            label="Other children living with this parent"
            from={0}
            to={6}
            value={form.otherChildren}
            set={(otherChildren) => set({ ...form, otherChildren })}
          />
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

const incomeLine = (name: string, s: AzShare): Line => ({
  label: `${name}, adjusted income`,
  cite: "Section II",
  amount: money(s.adjusted),
  note: s.otherChildren > 0 ? `${money(s.otherChildren)} came off for other children.` : undefined,
});

export function AzCalculator() {
  const [a, setA] = useState(START);
  const [b, setB] = useState(START);
  const [children, setChildren] = useState(1);
  const [older, setOlder] = useState(0);
  const [more, setMore] = useState<AzInputs["more"]>("a");
  const [days, setDays] = useState("");

  const r = useMemo(
    () => calculateAz({ a: toParent(a), b: toParent(b), children, older, more, days: num(days) }),
    [a, b, children, older, more, days],
  );

  const ready = r.combined > 0;
  const name = (w: "a" | "b") => (w === "a" ? "Parent A" : "Parent B");
  const flip = (w: "a" | "b") => (w === "a" ? "b" : "a");
  const mine = r.from === "a" ? r.a : r.b;
  const otherDiffers =
    r.otherReading.award !== r.award || (r.award > 0 && r.otherReading.payer !== r.payer);
  const pickChildren = (n: number) => {
    setChildren(n);
    setOlder(Math.min(older, n));
  };

  const lines: Line[] = [
    incomeLine("Parent A", r.a),
    incomeLine("Parent B", r.b),
    {
      label: `Basic amount, ${kids(children)}`,
      cite: "Section III.A",
      amount: money(r.basic),
      note: r.basic
        ? `On ${money(r.combined)} a month together.`
        : "The schedule starts at $750 a month together.",
    },
  ];
  if (r.older > 0)
    lines.push({
      label: `${kids(older)} 12 or older`,
      cite: "Section III.B",
      amount: `+${money(r.older)}`,
      note: "10% more for each older child's part.",
    });
  const costs = r.a.paid + r.b.paid;
  if (costs > 0)
    lines.push({
      label: "Costs for the children",
      cite: "Section III.B",
      amount: `+${money(costs)}`,
    });
  lines.push({
    label: `${name(r.from)}'s share, ${(mine.part * 100).toFixed(2)}%`,
    cite: "Section IV",
    amount: money(mine.share),
    note: `Of ${money(r.total)}.`,
  });
  if (r.timeOff > 0)
    lines.push({
      label: more === "equal" ? "Equal parenting time" : `${name(r.from)}'s ${num(days)} days`,
      cite: "Section V",
      amount: `−${money(r.timeOff)}`,
      note: `${+(r.timePart * 100).toFixed(1)}% of the basic amount${r.older > 0 ? " with the older-child part" : ""}.`,
    });
  if (mine.paid > 0)
    lines.push({
      label: `Costs ${name(r.from)} already pays`,
      cite: "Section VI",
      amount: `−${money(mine.paid)}`,
    });
  if (r.result < 0 && r.payer)
    lines.push({
      label: "Below zero, so it turns around",
      cite: "Section X.A.2",
      amount: money(r.presumed),
      note: `${name(r.payer)} pays instead.`,
    });
  if (r.reduced && r.payer)
    lines.push({
      label: `What ${name(r.payer)} has over the reserve`,
      cite: "Section VIII",
      amount: money(r.room),
      note: `The reserve is ${money(AZ_RESERVE)} a month, 80% of full-time pay at $${AZ_MINIMUM_WAGE.toFixed(2)} an hour.`,
    });

  return (
    <div className="text-ink">
      <ReviewBanner code="AZ" />
      <div className="border-b border-rule bg-cream">
        <div className="mx-auto max-w-6xl px-6 py-6">
          <a href="/" className={`${kicker} text-muted-foreground hover:text-primary`}>
            ← All calculators
          </a>
          <p className={`mt-3 ${kicker} text-primary`}>Arizona · A.R.S. § 25-320</p>
          <h1 className="mt-2 font-serif text-3xl">Arizona child support</h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink/80">
            Arizona looks up one amount for both parents' income together and splits it by share.
            Days with the children bring it down.{" "}
            <a href="/az/how-it-works" className={link}>
              How it works
            </a>{" "}
            ·{" "}
            <a href="/az/about" className={link}>
              About
            </a>
          </p>
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl gap-8 px-6 py-8 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Count label="Children" from={1} to={10} value={children} set={pickChildren} />
            <Count
              label="How many are 12 or older"
              from={0}
              to={children}
              value={older}
              set={setOlder}
            />
            <label className="text-sm font-medium">
              More time with
              <select
                value={more}
                onChange={(e) => setMore(e.target.value as AzInputs["more"])}
                className={box}
              >
                <option value="a">Parent A</option>
                <option value="b">Parent B</option>
                <option value="equal">Both, about equal</option>
              </select>
            </label>
            {more !== "equal" && (
              <Money
                label={`Days a year with ${name(flip(more))}`}
                hint="12 hours or more is a day. 6 to 11 is half. 3 to 5 is a quarter."
                value={days}
                set={setDays}
              />
            )}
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
                    {money(r.award)}
                    <span className="text-base text-muted-foreground">/mo</span>
                  </p>
                  <p className="mt-1 text-sm font-medium text-primary">
                    {r.payer && r.award > 0
                      ? `${name(r.payer)} pays ${name(flip(r.payer))}`
                      : "No support owed"}
                  </p>
                  {r.reduced && r.payer && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      Down from {money(r.presumed)}, so {name(r.payer)} keeps the reserve. The court
                      decides whether to do this, and looks at the other home first.
                    </p>
                  )}
                  {r.reduced && r.payer && (r.payer === "a" ? r.a : r.b).otherChildren > 0 && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      The court can also shrink what came off for {name(r.payer)}'s other children,
                      so all of the children are treated fairly.
                    </p>
                  )}
                  {r.belowFee && !r.reduced && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      {money(r.presumed)} is less than the $8 monthly payment fee, so there is no
                      award.
                    </p>
                  )}
                  {otherDiffers && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      The court's own worksheet counts the older-child part here. Read word for
                      word, the guidelines leave it out:{" "}
                      {r.otherReading.award > 0 && r.otherReading.payer
                        ? `${name(r.otherReading.payer)} would pay ${money(r.otherReading.award)}.`
                        : "no support would be owed."}
                    </p>
                  )}
                  {(r.overTop || children > 6) && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      The schedule stops at $30,000 a month together and at six children. This uses
                      its last figure. A parent can ask for more.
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
