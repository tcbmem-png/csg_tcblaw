/** South Dakota: one schedule on both parents' net income, a low-income comparison, and nights. */
import { useMemo, useState } from "react";
import { ReviewBanner } from "@/components/review-banner";
import {
  calculateSd,
  SD_ABATEMENT_NIGHTS,
  SD_MINIMUM_MONTHLY,
  SD_RESERVE,
  SD_SHARED_NIGHTS,
  type SdCustody,
  type SdNet,
  type SdOwed,
  type SdParent,
} from "@/lib/calc/states/sd/calc";
import { TX_TAX } from "@/lib/calc/states/tx/calc";

const box =
  "mt-1 block w-full rounded border border-rule bg-background px-3 py-2 text-sm text-ink outline-none focus:border-primary";
const link = "underline decoration-rule underline-offset-2 hover:text-primary";
const kicker = "font-mono text-[10px] uppercase tracking-widest";
const num = (s: string) => {
  const n = Number(s.replace(/[^0-9.]/g, ""));
  return Number.isFinite(n) ? n : 0;
};
const money = (n: number) => "$" + n.toLocaleString("en-US", { maximumFractionDigits: 0 });

const kids = (n: number) => `${n} ${n === 1 ? "child" : "children"}`;

const range = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => from + i);

const START = {
  net: "",
  gross: "",
  selfEmployed: false,
  retirement: "",
  other: "",
  insurance: "",
  childCare: "",
};
type Form = typeof START;
type TextKey = Exclude<keyof Form, "selfEmployed">;
type Who = "a" | "b";
type Kind = Who | "both" | "split";

/** A typed net income wins. Otherwise it is worked out from gross. */
const toParent = (f: Form): SdParent => ({
  net: f.net.trim() === "" ? undefined : num(f.net),
  gross: num(f.gross),
  selfEmployed: f.selfEmployed,
  retirement: num(f.retirement),
  other: num(f.other),
  insurance: num(f.insurance),
  childCare: num(f.childCare),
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

function ParentFields({
  name,
  form,
  set,
  worked,
}: {
  name: string;
  form: Form;
  set: (f: Form) => void;
  worked: SdNet;
}) {
  const field = (key: TextKey, label: string, hint?: string, placeholder?: string) => (
    <Money
      label={label}
      hint={hint}
      placeholder={placeholder}
      value={form[key]}
      set={(value) => set({ ...form, [key]: value })}
    />
  );
  return (
    <fieldset className="border-t border-rule pt-5">
      <legend className="pr-3 font-serif text-lg">{name}</legend>
      {field(
        "net",
        "Net monthly income",
        "After taxes, retirement and other support orders.",
        !worked.known && worked.gross > 0 ? String(worked.net) : "0",
      )}
      <details className="mt-4">
        <summary className="cursor-pointer text-sm underline decoration-rule underline-offset-2">
          Work it out from gross pay
        </summary>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {field(
            "gross",
            form.selfEmployed ? "Monthly self-employment income" : "Gross monthly wages",
            form.net.trim() === ""
              ? `The law presumes at least ${money(SD_MINIMUM_MONTHLY)} from January 1, 2027.`
              : "Clear the net income box to use this.",
          )}
          <label className="text-sm font-medium">
            Works as
            <select
              value={form.selfEmployed ? "self" : "employee"}
              onChange={(e) => set({ ...form, selfEmployed: e.target.value === "self" })}
              className={box}
            >
              <option value="employee">An employee</option>
              <option value="self">Self-employed</option>
            </select>
          </label>
          {field("retirement", "Retirement, monthly", "Counts up to 10% of gross.")}
          {field(
            "other",
            "Other deductions, monthly",
            "Support paid on other orders. Work costs an employer does not repay.",
          )}
        </div>
      </details>
      <details className="mt-3">
        <summary className="cursor-pointer text-sm underline decoration-rule underline-offset-2">
          Costs this parent pays for the children
        </summary>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {field("insurance", "Health insurance, monthly", "The children's part only.")}
          {field(
            "childCare",
            "Child care, monthly",
            "For work or school. Take off 25% if the federal credit is available.",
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

const name = (w: Who) => (w === "a" ? "Parent A" : "Parent B");
const other = (w: Who) => (w === "a" ? "Parent B" : "Parent A");

const netLine = (w: Who, n: SdNet): Line => ({
  label: `${name(w)}, net income`,
  cite: "§ 25-7-6.7",
  amount: money(n.net),
  note:
    !n.known && n.gross > 0
      ? `${money(n.gross)} gross, less ${money(n.taxes)} in taxes and ${money(n.deductions)} in deductions. ${TX_TAX.year} federal rates, single.`
      : undefined,
});

const owedLines = (w: Who, o: SdOwed): Line[] => {
  const lines: Line[] = [
    {
      label: `${name(w)}'s share, ${kids(o.children)}`,
      cite: "§ 25-7-6.2",
      amount: money(o.share),
      note: `${o.percent}% of the ${money(o.schedule)} schedule amount.`,
    },
  ];
  if (o.alone !== null)
    lines.push({
      label: `On ${name(w)}'s income alone`,
      cite: "§ 25-7-6.2",
      amount: money(o.alone),
      note: `A low income uses the smaller of the two. It leaves about ${money(SD_RESERVE)} to live on.`,
    });
  return lines;
};

export function SdCalculator() {
  const [a, setA] = useState(START);
  const [b, setB] = useState(START);
  const [children, setChildren] = useState(1);
  const [kind, setKind] = useState<Kind>("b");
  const [month, setMonth] = useState("0");
  const [nights, setNights] = useState("182.5");
  const [withA, setWithA] = useState(1);

  const r = useMemo(() => {
    const custody: SdCustody =
      kind === "split"
        ? { kind, withA }
        : kind === "both"
          ? { kind: "shared", nightsWithA: num(nights) }
          : { kind: "primary", with: kind, nightsAMonth: num(month) };
    return calculateSd({ a: toParent(a), b: toParent(b), children, custody });
  }, [a, b, children, kind, month, nights, withA]);

  const ready = r.combined > 0;
  const pickChildren = (n: number) => {
    setChildren(n);
    setWithA(1);
    if (n < 2 && kind === "split") setKind("b");
  };
  const tooFew = Math.min(num(nights), 365 - num(nights)) < SD_SHARED_NIGHTS;

  const lines: Line[] = [netLine("a", r.a), netLine("b", r.b)];
  if (r.owedByA) lines.push(...owedLines("a", r.owedByA));
  if (r.owedByB) lines.push(...owedLines("b", r.owedByB));
  if (r.owedByA && r.owedByB)
    lines.push({ label: "The difference", cite: "§ 25-7-6.23", amount: money(r.basic) });
  if (r.shared) {
    const s = r.shared;
    lines.push(
      {
        label: "The schedule amount, raised by half",
        cite: "§ 25-7-6.27(1)",
        amount: money(s.raised),
        note: `${money(s.schedule)} × 1.5, split ${r.a.percent}% and ${r.b.percent}%.`,
      },
      { label: "Parent A's part, for nights with B", cite: "§ 25-7-6.27(3)", amount: money(s.a) },
      { label: "Parent B's part, for nights with A", cite: "§ 25-7-6.27(3)", amount: money(s.b) },
      {
        label: "The difference",
        cite: "§ 25-7-6.27(5)",
        amount: money(r.basic),
      },
    );
  }
  if (r.insuranceOwed)
    lines.push({
      label: `${name(r.insuranceOwed.from)}'s part of the insurance`,
      cite: "§ 25-7-6.16",
      amount: money(r.insuranceOwed.amount),
      note: r.insuranceLimited
        ? "Held to 8% of net income, as the state's calculator does. Above that, the statute does not call the cost reasonable."
        : undefined,
    });
  if (r.careOwed)
    lines.push({
      label: `${name(r.careOwed.from)}'s part of the child care`,
      cite: "§ 25-7-6.18",
      amount: money(r.careOwed.amount),
      note: "A court may split it. It does not have to.",
    });

  return (
    <div className="text-ink">
      <ReviewBanner code="SD" />
      <div className="border-b border-rule bg-cream">
        <div className="mx-auto max-w-6xl px-6 py-6">
          <a href="/" className={`${kicker} text-muted-foreground hover:text-primary`}>
            ← All calculators
          </a>
          <p className={`mt-3 ${kicker} text-primary`}>South Dakota · SDCL § 25-7-6.2</p>
          <h1 className="mt-2 font-serif text-3xl">South Dakota child support</h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink/80">
            South Dakota looks up one amount for both parents' take-home income and splits it by
            share. A low income gets a second look. Nights can bring it down.{" "}
            <a href="/sd/how-it-works" className={link}>
              How it works
            </a>{" "}
            ·{" "}
            <a href="/sd/about" className={link}>
              About
            </a>
          </p>
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl gap-8 px-6 py-8 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Count label="Children" from={1} to={6} value={children} set={pickChildren} />
            <label className="text-sm font-medium">
              Where the children live
              <select
                value={kind}
                onChange={(e) => setKind(e.target.value as Kind)}
                className={box}
              >
                <option value="a">Mostly with Parent A</option>
                <option value="b">Mostly with Parent B</option>
                <option value="both">With both, 180 nights or more each</option>
                {children > 1 && <option value="split">Some with each parent</option>}
              </select>
            </label>
            {(kind === "a" || kind === "b") && (
              <label className="text-sm font-medium">
                Overnights a month with {other(kind)}
                <input
                  inputMode="decimal"
                  value={month}
                  onChange={(e) => setMonth(e.target.value)}
                  className={box}
                />
                <span className="mt-1 block text-xs font-normal text-muted-foreground">
                  From {SD_ABATEMENT_NIGHTS}, a court may take something off.
                </span>
              </label>
            )}
            {kind === "both" && (
              <label className="text-sm font-medium">
                Overnights a year with Parent A
                <input
                  inputMode="decimal"
                  value={nights}
                  onChange={(e) => setNights(e.target.value)}
                  className={box}
                />
                <span className="mt-1 block text-xs font-normal text-muted-foreground">
                  {tooFew
                    ? `Each parent needs at least ${SD_SHARED_NIGHTS}. With fewer, choose the parent the children mostly live with.`
                    : "Out of 365. Enter 182.5 for an equal schedule."}
                </span>
              </label>
            )}
            {kind === "split" && (
              <Count
                label="Children living with Parent A"
                from={1}
                to={children - 1}
                value={withA}
                set={setWithA}
              />
            )}
          </div>
          <ParentFields name="Parent A" form={a} set={setA} worked={r.a} />
          <ParentFields name="Parent B" form={b} set={setB} worked={r.b} />
        </div>

        <aside className="lg:sticky lg:top-4 lg:self-start">
          <div className="rounded-lg border border-rule bg-cream p-6">
            <div role="status">
              <p className={`${kicker} text-primary`}>Monthly support</p>
              {!ready ? (
                <p className="mt-3 text-sm text-muted-foreground">
                  Enter income to see the calculation.
                </p>
              ) : kind === "both" && tooFew ? (
                <p className="mt-3 text-sm text-muted-foreground">
                  The shared parenting formula needs {SD_SHARED_NIGHTS} nights a year in each home.
                </p>
              ) : (
                <>
                  <p className="mt-2 font-serif text-4xl">
                    {money(r.award)}
                    <span className="text-base text-muted-foreground">/mo</span>
                  </p>
                  <p className="mt-1 text-sm font-medium text-primary">
                    {r.payer ? `${name(r.payer)} pays ${other(r.payer)}` : "No support owed"}
                  </p>
                  {r.abatement && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      For the nights, a court may take off {money(r.abatement.from)} to{" "}
                      {money(r.abatement.to)} (§ 25-7-6.14). That is not in this figure.
                    </p>
                  )}
                  {r.shared && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      A court decides whether to use the shared parenting formula.
                    </p>
                  )}
                  {r.hardship && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      This is more than half of the paying parent's net income. The law presumes a
                      hardship, and a court may lower it (§ 25-7-6.10).
                    </p>
                  )}
                  {r.overTop && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      The schedule stops at $30,000 a month together. This uses its last row. Above
                      that, a court looks at the children's needs (§ 25-7-6.9).
                    </p>
                  )}
                </>
              )}
            </div>
            {ready && !(kind === "both" && tooFew) && (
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
