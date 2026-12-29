/** New Mexico: one schedule on both parents' gross income, a reserve, and Worksheets A and B. */
import { useMemo, useState } from "react";
import { ReviewBanner } from "@/components/review-banner";
import {
  calculateNm,
  NM_SHARED_DAYS,
  NM_TOP,
  type NmCustody,
  type NmParent,
} from "@/lib/calc/states/nm/calc";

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

const START = { gross: "", paidToOthers: "", insurance: "", childCare: "", extra: "" };
type Form = typeof START;
type Who = "a" | "b";
type Kind = Who | "both";

const toParent = (f: Form): NmParent => ({
  gross: num(f.gross),
  paidToOthers: num(f.paidToOthers),
  insurance: num(f.insurance),
  childCare: num(f.childCare),
  extra: num(f.extra),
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
        {field("gross", "Gross monthly income", "Before taxes.")}
        {field(
          "paidToOthers",
          "Alimony and earlier children, monthly",
          "Alimony paid, and support for children from before.",
        )}
      </div>
      <details className="mt-4">
        <summary className="cursor-pointer text-sm underline decoration-rule underline-offset-2">
          Costs this parent pays for the children
        </summary>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {field("insurance", "Health and dental insurance, monthly", "The children's part only.")}
          {field("childCare", "Work-related child care, monthly")}
          {field(
            "extra",
            "Other costs, monthly",
            "Uninsured medical over $100 a year for each child, special schooling, long-distance visits.",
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
const percent = (n: number) => `${Math.round(n * 1000) / 10}%`;

export function NmCalculator() {
  const [a, setA] = useState(START);
  const [b, setB] = useState(START);
  const [children, setChildren] = useState(1);
  const [kind, setKind] = useState<Kind>("b");
  const [days, setDays] = useState("182.5");

  const r = useMemo(() => {
    const custody: NmCustody =
      kind === "both" ? { kind: "shared", daysWithA: num(days) } : { kind: "basic", with: kind };
    return calculateNm({ a: toParent(a), b: toParent(b), children, custody });
  }, [a, b, children, kind, days]);

  const tooFew = kind === "both" && Math.min(num(days), 365 - num(days)) < NM_SHARED_DAYS - 0.5;
  const ready = r.combined > 0;
  const payer: Who = kind === "b" ? "a" : "b";
  const side = { a: r.a, b: r.b };

  const lines: Line[] = [
    {
      label: "Income together",
      cite: "§ 40-4-11.1(G)",
      amount: money(r.combined),
      note: `Parent A ${percent(r.a.share)}, Parent B ${percent(r.b.share)}.`,
    },
  ];
  if (r.reserve)
    lines.push({
      label: `On ${name(payer)}'s income alone, ${kids(children)}`,
      cite: "8.50.108.10(B) NMAC",
      amount: money(r.schedule),
      note: `${name(payer)}'s income is in the schedule's low-income area. Only that income counts, and the added costs are left out.`,
    });
  else {
    lines.push({
      label: `Schedule amount, ${kids(children)}`,
      cite: "8.50.108.10 NMAC",
      amount: money(r.schedule),
      note:
        r.combined > NM_TOP ? "The top row, plus a part of the income over $40,000." : undefined,
    });
    if (r.worksheet === "B")
      lines.push(
        {
          label: "Raised by half for two homes",
          cite: "Worksheet B, line 5",
          amount: money(r.schedule * 1.5),
        },
        {
          label: "Parent A owes",
          cite: "Worksheet B, line 10",
          amount: money(r.a.basic),
          note: `Their share, less ${r.daysPercentA}% for days with them.`,
        },
        {
          label: "Parent B owes",
          cite: "Worksheet B, line 10",
          amount: money(r.b.basic),
          note: `Their share, less ${100 - r.daysPercentA}% for days with them.`,
        },
        { label: "The difference", cite: "Worksheet B, line 11", amount: money(r.basic) },
      );
    else
      lines.push({
        label: `${name(payer)}'s share`,
        cite: "Worksheet A, line 9",
        amount: money(side[payer].basic),
        note: `${percent(side[payer].share)} of the schedule amount.`,
      });
  }
  if (r.costsOwed)
    lines.push({
      label: `${name(r.costsOwed.from)}'s part of the costs`,
      cite: r.worksheet === "B" ? "Worksheet B, line 17" : "Worksheet A, line 11",
      amount: money(r.costsOwed.amount),
      note: `The costs come to ${money(r.costs)}, split by share, less what each parent pays.`,
    });

  return (
    <div className="text-ink">
      <ReviewBanner code="NM" />
      <div className="border-b border-rule bg-cream">
        <div className="mx-auto max-w-6xl px-6 py-6">
          <a href="/" className={`${kicker} text-muted-foreground hover:text-primary`}>
            ← All calculators
          </a>
          <p className={`mt-3 ${kicker} text-primary`}>New Mexico · NMSA 1978, § 40-4-11.1</p>
          <h1 className="mt-2 font-serif text-3xl">New Mexico child support</h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink/80">
            New Mexico looks up one amount for both parents' gross income and splits it by share. A
            low income is looked at alone. At 35% of the year with each parent, the days count.{" "}
            <a href="/nm/how-it-works" className={link}>
              How it works
            </a>{" "}
            ·{" "}
            <a href="/nm/about" className={link}>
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
              Where the children live
              <select
                value={kind}
                onChange={(e) => setKind(e.target.value as Kind)}
                className={box}
              >
                <option value="a">Mostly with Parent A</option>
                <option value="b">Mostly with Parent B</option>
                <option value="both">With both, 128 days or more each</option>
              </select>
            </label>
            {kind === "both" && (
              <label className="text-sm font-medium">
                Days a year with Parent A
                <input
                  inputMode="decimal"
                  value={days}
                  onChange={(e) => setDays(e.target.value)}
                  className={box}
                />
                <span className="mt-1 block text-xs font-normal text-muted-foreground">
                  {tooFew
                    ? `Each parent needs at least ${NM_SHARED_DAYS}. With fewer, choose the parent the children mostly live with.`
                    : "24-hour days, out of 365. Enter 182.5 for an equal schedule."}
                </span>
              </label>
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
              ) : tooFew ? (
                <p className="mt-3 text-sm text-muted-foreground">
                  Worksheet B needs {NM_SHARED_DAYS} days a year with each parent.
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
                  {r.overpaid > 0 && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      {name(payer)} already pays {money(r.overpaid)} more than their share in costs.
                      Worksheet A does not have the other parent pay it back.
                    </p>
                  )}
                  {r.hardship && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      This is more than 40% of the paying parent's gross income. The law presumes a
                      hardship, and a court may lower it (§ 40-4-11.1(L)).
                    </p>
                  )}
                </>
              )}
            </div>
            {ready && !tooFew && (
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
