/** Wisconsin: percentage of gross income, with shared and split placement. */
import { useMemo, useState } from "react";
import { ReviewBanner } from "@/components/review-banner";
import {
  calculateWi,
  wiLowIncome,
  wiProRata,
  wiRates,
  WI_HIGH_TIERS,
  WI_LOW_INCOME,
  WI_SHARED_MIN,
} from "@/lib/calc/states/wi/calc";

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
const kids = (n: number) => `${n} ${n === 1 ? "child" : "children"}`;

type Placement = "a" | "b" | "shared" | "mixed";
const COUNTS = Array.from({ length: 11 }, (_, i) => i);

export function WiCalculator() {
  const [incomeA, setIncomeA] = useState("");
  const [incomeB, setIncomeB] = useState("");
  const [earlierA, setEarlierA] = useState("");
  const [earlierB, setEarlierB] = useState("");
  const [placement, setPlacement] = useState<Placement>("a");
  const [children, setChildren] = useState(1);
  const [mixed, setMixed] = useState({ withA: 1, withB: 1, shared: 0 });
  const [time, setTime] = useState("50");
  const [low, setLow] = useState(false);
  const [high, setHigh] = useState(false);

  const { withA, withB, shared } =
    placement === "mixed"
      ? mixed
      : {
          withA: placement === "a" ? children : 0,
          withB: placement === "b" ? children : 0,
          shared: placement === "shared" ? children : 0,
        };
  const total = withA + withB + shared;
  const timeA = num(time);
  const badTime = shared > 0 && (timeA < WI_SHARED_MIN || timeA > 100 - WI_SHARED_MIN);
  const needA = withB + shared > 0;
  const needB = withA + shared > 0;

  const input = useMemo(
    () => ({
      incomeA: num(incomeA),
      incomeB: num(incomeB),
      earlierA: num(earlierA),
      earlierB: num(earlierB),
      withA,
      withB,
      shared,
      sharedPercentA: timeA,
    }),
    [incomeA, incomeB, earlierA, earlierB, withA, withB, shared, timeA],
  );
  const r = useMemo(
    () => calculateWi({ ...input, useLowIncome: low, useHighIncome: high }),
    [input, low, high],
  );
  const payerIncome = needA ? r.incomeA : r.incomeB;
  const single = r.placement === "primary" && total > 0;
  const canLow = single && wiLowIncome(payerIncome, total) !== null;
  const canHigh = single && payerIncome > WI_HIGH_TIERS[0];
  const ready = total > 0 && ((needA && r.incomeA > 0) || (needB && r.incomeB > 0));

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
  const option = (label: string, hint: string, on: boolean, set: (b: boolean) => void) => (
    <label className="flex items-start gap-2 text-sm">
      <input
        type="checkbox"
        checked={on}
        onChange={(e) => set(e.target.checked)}
        className="mt-1"
      />
      <span>
        {label}
        <span className="block text-xs text-muted-foreground">{hint}</span>
      </span>
    </label>
  );

  const lines: { label: string; cite: string; amount: string; note?: string }[] = [];
  if (single) {
    const [r1, r2, r3] = wiRates(total);
    lines.push({
      label: r.lowIncome ? `Low-income amount for ${kids(total)}` : `${r1}% for ${kids(total)}`,
      cite: r.lowIncome
        ? "DCF 150.04(4), Appendix C"
        : high && canHigh
          ? "DCF 150.035(2), 150.04(5)"
          : "DCF 150.035(2)",
      amount: money(needA ? r.primaryA : r.primaryB),
      note: r.lowIncome
        ? `${WI_LOW_INCOME.year} schedule, income up to $${r.lowIncome.upTo.toLocaleString("en-US")}.`
        : high && canHigh
          ? `${r1}% to $7,000, ${r2}% to $12,500, ${r3}% above.`
          : `Of ${money(payerIncome)}.`,
    });
  } else if (total > 0) {
    const each = r.placement === "shared" ? wiRates(shared)[0] : wiProRata(total);
    const primaryLine = (name: string, n: number, income: number, amount: number) =>
      lines.push({
        label: `${name}, for ${kids(n)}`,
        cite: "DCF 150.04(3)(b)",
        amount: money(amount),
        note: `${money(income)} times ${pct(each * n)}, ${pct(each)} a child.`,
      });
    if (withB > 0) primaryLine("Parent A", withB, r.incomeA, r.primaryA);
    if (withA > 0) primaryLine("Parent B", withA, r.incomeB, r.primaryB);
    if (shared > 0) {
      const rate = r.placement === "shared" ? each : each * shared;
      lines.push({
        label: "Parent A, shared time",
        cite: "DCF 150.035(1)(b)2.-4.",
        amount: money(r.sharedA),
        note: `${money(r.incomeA)} times ${pct(rate)}, times 150%, times ${pct(100 - timeA)}, the time with Parent B.`,
      });
      lines.push({
        label: "Parent B, shared time",
        cite: "DCF 150.035(1)(b)2.-4.",
        amount: money(r.sharedB),
        note: `${money(r.incomeB)} times ${pct(rate)}, times 150%, times ${pct(timeA)}, the time with Parent A.`,
      });
    }
    lines.push({
      label: r.limitedTo === null ? "Difference" : "Held to the regular percentage",
      cite:
        { split: "DCF 150.04(3)(c)", combined: "DCF 150.04(6)(b)4." }[r.placement as string] ??
        "DCF 150.035(1)(b)5.",
      amount: money(Math.abs(r.netFromA)),
      note:
        r.limitedTo === null ? "" : "The difference was higher. The payer owes the lesser amount.",
    });
  }

  return (
    <div className="text-ink">
      <ReviewBanner code="WI" />
      <div className="border-b border-rule bg-cream">
        <div className="mx-auto max-w-6xl px-6 py-6">
          <a href="/" className={`${kicker} text-muted-foreground hover:text-primary`}>
            ← All calculators
          </a>
          <p className={`mt-3 ${kicker} text-primary`}>Wisconsin · Chapter DCF 150</p>
          <h1 className="mt-2 font-serif text-3xl">Wisconsin child support</h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink/80">
            Wisconsin takes a percentage of the paying parent's gross income. When both parents have
            the children a quarter of the year or more, both incomes and the time with each count.{" "}
            <a href="/wi/how-it-works" className={link}>
              How it works
            </a>{" "}
            ·{" "}
            <a href="/wi/about" className={link}>
              About
            </a>
          </p>
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl gap-8 px-6 py-8 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-medium">
              Placement
              <select
                value={placement}
                onChange={(e) => setPlacement(e.target.value as Placement)}
                className={box}
              >
                <option value="a">Mostly with Parent A</option>
                <option value="b">Mostly with Parent B</option>
                <option value="shared">Shared, 25% or more with each</option>
                <option value="mixed">Different for different children</option>
              </select>
            </label>
            {placement !== "mixed" && (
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
          {placement === "mixed" && (
            <div className="grid gap-4 sm:grid-cols-3">
              {(
                [
                  ["withA", "Mostly with Parent A"],
                  ["withB", "Mostly with Parent B"],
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
              "25 to 75 for shared placement. 92 days is 25%.",
            )}
          <div className="grid gap-4 sm:grid-cols-2">
            {needA && field("Parent A's gross monthly income", incomeA, setIncomeA)}
            {needB && field("Parent B's gross monthly income", incomeB, setIncomeB)}
            {needA &&
              field(
                "Parent A's support for earlier children",
                earlierA,
                setEarlierA,
                "Monthly. Only duties that came first.",
              )}
            {needB &&
              field(
                "Parent B's support for earlier children",
                earlierB,
                setEarlierB,
                "Monthly. Only duties that came first.",
              )}
          </div>
          {canLow &&
            option(
              "Use the low-income schedule",
              "A court may, when a payer's circumstances limit the ability to pay (DCF 150.04(4)).",
              low,
              setLow,
            )}
          {canHigh &&
            option(
              "Use the lower high-income percentages",
              "A court may apply them to income over $7,000 a month (DCF 150.04(5)).",
              high,
              setHigh,
            )}
        </div>

        <aside className="lg:sticky lg:top-4 lg:self-start">
          <div className="rounded-lg border border-rule bg-cream p-6">
            <div role="status">
              <p className={`${kicker} text-primary`}>Monthly support</p>
              {badTime ? (
                <p className="mt-3 text-sm">
                  Shared placement means at least 25 percent of the year with each parent. Below
                  that, choose the parent the children mostly live with.
                </p>
              ) : ready ? (
                <>
                  <p className="mt-2 font-serif text-4xl">
                    {money(Math.abs(r.netFromA))}
                    <span className="text-base text-muted-foreground">/mo</span>
                  </p>
                  <p className="mt-1 text-sm font-medium text-primary">
                    {r.netFromA > 0
                      ? "Parent A pays Parent B"
                      : r.netFromA < 0
                        ? "Parent B pays Parent A"
                        : "No support owed"}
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
                {shared > 0 && (
                  <p className="mt-3 text-xs text-muted-foreground">
                    The court also divides variable costs, such as child care and tuition. They are
                    not included.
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
