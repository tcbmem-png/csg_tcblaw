/** New Hampshire: a percentage of combined net income, a reserve, and DCSS 650's order of steps. */
import { useMemo, useState } from "react";
import { ReviewBanner } from "@/components/review-banner";
import {
  calculateNh,
  NH_RESERVE,
  type NhFrequency,
  type NhParent,
} from "@/lib/calc/states/nh/calc";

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
  paidToOthers: "",
  halfSelfEmploymentTax: "",
  retirement: "",
  stateTax: "",
  childCare: "",
  medical: "",
};
type Form = typeof START;
type Who = "a" | "b";
/** RSA 458-C:2, VIII-c. The formula does not use it; a court can. */
type NhTime = "one" | "shared" | "equal";

const toParent = (f: Form): NhParent => ({
  gross: num(f.gross),
  paidToOthers: num(f.paidToOthers),
  halfSelfEmploymentTax: num(f.halfSelfEmploymentTax),
  retirement: num(f.retirement),
  stateTax: num(f.stateTax),
  childCare: num(f.childCare),
  medical: num(f.medical),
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
  const field = (key: keyof Form, label: string, hint?: string) => (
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
        {field("gross", "Gross monthly income", "Before taxes. Weekly pay times 4.33.")}
        {field("childCare", "Work-related child care, monthly", "What this parent pays.")}
        {field("medical", "The children's health coverage, monthly", "What this parent pays.")}
      </div>
      <details className="mt-4">
        <summary className="cursor-pointer text-sm underline decoration-rule underline-offset-2">
          Other amounts that come off
        </summary>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {field("paidToOthers", "Court-ordered support paid to others, monthly")}
          {field("halfSelfEmploymentTax", "Half of self-employment tax, monthly")}
          {field("retirement", "Mandatory retirement, monthly", "Not savings by choice.")}
          {field("stateTax", "State income tax, monthly", "New Hampshire has none on wages.")}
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
const percent = (n: number) => `${Number((n * 100).toFixed(2))}%`;
const whole = (n: number) => `$${n.toLocaleString("en-US")}`;
const EVERY = { weekly: "/week", biweekly: "/2 weeks", monthly: "/mo" };
const TITLE = {
  weekly: "Weekly support",
  biweekly: "Support every two weeks",
  monthly: "Monthly support",
};

export function NhCalculator() {
  const [a, setA] = useState(START);
  const [b, setB] = useState(START);
  const [children, setChildren] = useState(1);
  const [lives, setLives] = useState<Who>("b");
  const [frequency, setFrequency] = useState<NhFrequency>("monthly");
  const [time, setTime] = useState<NhTime>("one");

  const r = useMemo(
    () => calculateNh({ a: toParent(a), b: toParent(b), children, with: lives, frequency }),
    [a, b, children, lives, frequency],
  );
  const ready = r.combined > 0;
  const payer = name(r.payer);

  const lines: Line[] = [
    {
      label: "Adjusted income together",
      cite: "RSA 458-C:2, I",
      amount: money(r.combined),
    },
    {
      label: "Net income together",
      cite: "RSA 458-C:2, VI",
      amount: money(r.net),
      note: "After standard federal taxes, the same for everyone.",
    },
    {
      label: `Support for ${kids(children)}`,
      cite: "RSA 458-C:3, I",
      amount: money(r.total),
      note: `${Number(r.percent.toFixed(3))}% of net income.${
        r.aboveTable ? " Above the state's printed table, by the same formula." : ""
      }`,
    },
    {
      label: `${payer}'s share`,
      cite: "RSA 458-C:3, II",
      amount: money(r.owed),
      note: `${percent(r.share)}, after the other parent's child care and medical costs.`,
    },
    {
      label: `${payer} has above the reserve`,
      cite: "RSA 458-C:3, IV",
      amount: money(Math.max(0, r.available)),
      note: `Adjusted income less ${whole(NH_RESERVE)}. ${
        r.basis === "share"
          ? "Enough to pay the share."
          : r.basis === "reserve"
            ? "Support stops here."
            : "Support is the $50 minimum."
      }`,
    },
  ];

  const timeNote =
    time === "one"
      ? null
      : r.similar
        ? time === "equal"
          ? "The incomes are within 10%. If the parents also split child care, uninsured medical and agreed activities evenly, the law presumes $0."
          : "The incomes are within 10%. If the parents also split child care, uninsured medical and agreed activities evenly, the law presumes a different number from this one."
        : "The incomes are more than 10% apart. The law says this number may or may not be the right one. A court looks at whether the lower earner can keep up a similar home.";

  return (
    <div className="text-ink">
      <ReviewBanner code="NH" />
      <div className="border-b border-rule bg-cream">
        <div className="mx-auto max-w-6xl px-6 py-6">
          <a href="/" className={`${kicker} text-muted-foreground hover:text-primary`}>
            ← All calculators
          </a>
          <p className={`mt-3 ${kicker} text-primary`}>New Hampshire · RSA 458-C</p>
          <h1 className="mt-2 font-serif text-3xl">New Hampshire child support</h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink/80">
            New Hampshire takes a percentage of both parents' net income and splits it by share. The
            paying parent keeps a reserve.{" "}
            <a href="/nh/how-it-works" className={link}>
              How it works
            </a>{" "}
            ·{" "}
            <a href="/nh/about" className={link}>
              About
            </a>
          </p>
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
                {[1, 2, 3, 4].map((n) => (
                  <option key={n} value={n}>
                    {n === 4 ? "4 or more" : n}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm font-medium">
              Who receives support
              <select
                value={lives}
                onChange={(e) => setLives(e.target.value as Who)}
                className={box}
              >
                <option value="a">Parent A</option>
                <option value="b">Parent B</option>
              </select>
            </label>
            <label className="text-sm font-medium">
              Time with the children
              <select
                value={time}
                onChange={(e) => setTime(e.target.value as NhTime)}
                className={box}
              >
                <option value="one">Mostly with one parent</option>
                <option value="shared">Each more than 35%</option>
                <option value="equal">Each more than 40%</option>
              </select>
            </label>
            <label className="text-sm font-medium">
              Paid
              <select
                value={frequency}
                onChange={(e) => setFrequency(e.target.value as NhFrequency)}
                className={box}
              >
                <option value="weekly">Every week</option>
                <option value="biweekly">Every two weeks</option>
                <option value="monthly">Every month</option>
              </select>
            </label>
          </div>
          <ParentFields name="Parent A" form={a} set={setA} />
          <ParentFields name="Parent B" form={b} set={setB} />
        </div>

        <aside className="lg:sticky lg:top-4 lg:self-start">
          <div className="rounded-lg border border-rule bg-cream p-6">
            <div role="status">
              <p className={`${kicker} text-primary`}>{TITLE[frequency]}</p>
              {!ready ? (
                <p className="mt-3 text-sm text-muted-foreground">
                  Enter income to see the calculation.
                </p>
              ) : (
                <>
                  <p className="mt-2 font-serif text-4xl">
                    {whole(r.award)}
                    <span className="text-base text-muted-foreground">{EVERY[frequency]}</span>
                  </p>
                  <p className="mt-1 text-sm font-medium text-primary">
                    {payer} pays {name(lives)}
                  </p>
                  {timeNote && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      {timeNote} (RSA 458-C:5, I(h))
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
                <li className="py-2.5 text-xs text-muted-foreground">
                  Medical support is separate. The usual figure is 4% of each parent's gross income:{" "}
                  {whole(r.medical.a)} for Parent A, {whole(r.medical.b)} for Parent B, monthly (RSA
                  458-C:3, V).
                </li>
              </ol>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
