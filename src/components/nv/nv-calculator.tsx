/** Nevada: tiered percentage of gross income, offset when custody is joint. */
import { useMemo, useState } from "react";
import { ReviewBanner } from "@/components/review-banner";
import {
  calculateNv,
  nvLowIncome,
  nvRates,
  NV_LOW_INCOME,
  NV_MAX_CHILDREN,
  type NvParent,
} from "@/lib/calc/states/nv/calc";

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

type Custody = "a" | "b" | "joint" | "mixed";
const COUNTS = Array.from({ length: NV_MAX_CHILDREN + 1 }, (_, i) => i);

export function NvCalculator() {
  const [incomeA, setIncomeA] = useState("");
  const [incomeB, setIncomeB] = useState("");
  const [addedA, setAddedA] = useState("");
  const [addedB, setAddedB] = useState("");
  const [custody, setCustody] = useState<Custody>("a");
  const [children, setChildren] = useState(1);
  const [mixed, setMixed] = useState({ withA: 1, withB: 1, joint: 0 });
  const [low, setLow] = useState(false);

  const where =
    custody === "mixed"
      ? mixed
      : {
          withA: custody === "a" ? children : 0,
          withB: custody === "b" ? children : 0,
          joint: custody === "joint" ? children : 0,
        };
  const owedByA = where.withB + where.joint;
  const owedByB = where.withA + where.joint;
  const tooMany = where.withA + where.withB + where.joint > NV_MAX_CHILDREN;
  const a = num(incomeA);
  const b = num(incomeB);
  const canLow =
    (owedByA > 0 && !tooMany && nvLowIncome(a, owedByA) !== null) ||
    (owedByB > 0 && !tooMany && nvLowIncome(b, owedByB) !== null);

  const r = useMemo(
    () =>
      tooMany
        ? null
        : calculateNv({
            incomeA: a,
            incomeB: b,
            withA: where.withA,
            withB: where.withB,
            joint: where.joint,
            useLowIncome: low && canLow,
            addedToA: num(addedA),
            addedToB: num(addedB),
          }),
    [a, b, where.withA, where.withB, where.joint, low, canLow, addedA, addedB, tooMany],
  );
  const ready = (owedByA > 0 && a > 0) || (owedByB > 0 && b > 0);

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

  const lines = (label: string, p: NvParent) => {
    if (p.children === 0) return [];
    const [r1, r2, r3] = nvRates(p.children);
    const out = [
      {
        label: `${label}: base for ${p.children} ${p.children === 1 ? "child" : "children"}`,
        cite: p.lowIncome ? "NAC 425.145" : "NAC 425.140",
        amount: money(p.base),
        note: p.lowIncome
          ? `${NV_LOW_INCOME.year} low-income schedule, income up to $${p.lowIncome.upTo.toLocaleString("en-US")}.`
          : `${r1}% to $6,000, ${r2}% to $10,000, ${r3}% above.`,
      },
    ];
    if (p.added > 0)
      out.push({
        label: `${label}: child care and medical support`,
        cite: "NAC 425.117",
        amount: "+ " + money(p.added),
        note: "",
      });
    return out;
  };

  return (
    <div className="text-ink">
      <ReviewBanner code="NV" />
      <div className="border-b border-rule bg-cream">
        <div className="mx-auto max-w-6xl px-6 py-6">
          <a href="/" className={`${kicker} text-muted-foreground hover:text-primary`}>
            ← All calculators
          </a>
          <p className={`mt-3 ${kicker} text-primary`}>Nevada · NAC chapter 425</p>
          <h1 className="mt-2 font-serif text-3xl">Nevada child support</h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink/80">
            Nevada takes a percentage of the paying parent's gross income. With joint custody, each
            parent's amount is worked out and one is subtracted from the other.{" "}
            <a href="/nv/how-it-works" className={link}>
              How it works
            </a>{" "}
            ·{" "}
            <a href="/nv/about" className={link}>
              About
            </a>
          </p>
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl gap-8 px-6 py-8 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-medium">
              Physical custody
              <select
                value={custody}
                onChange={(e) => setCustody(e.target.value as Custody)}
                className={box}
              >
                <option value="a">Primary with Parent A</option>
                <option value="b">Primary with Parent B</option>
                <option value="joint">Joint</option>
                <option value="mixed">Different for different children</option>
              </select>
            </label>
            {custody !== "mixed" && (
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
          {custody === "mixed" && (
            <div className="grid gap-4 sm:grid-cols-3">
              {(
                [
                  ["withA", "Primary with Parent A"],
                  ["withB", "Primary with Parent B"],
                  ["joint", "Joint"],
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
          <div className="grid gap-4 sm:grid-cols-2">
            {owedByA > 0 && field("Parent A's gross monthly income", incomeA, setIncomeA)}
            {owedByB > 0 && field("Parent B's gross monthly income", incomeB, setIncomeB)}
          </div>
          {canLow && (
            <label className="flex items-start gap-2 text-sm">
              <input
                type="checkbox"
                checked={low}
                onChange={(e) => setLow(e.target.checked)}
                className="mt-1"
              />
              <span>
                Use the low-income schedule
                <span className="block text-xs text-muted-foreground">
                  A court uses it when it finds that a parent's circumstances limit the ability to
                  pay (NAC 425.145).
                </span>
              </span>
            </label>
          )}
          <div className="grid gap-4 border-t border-rule pt-5 sm:grid-cols-2">
            {owedByA > 0 &&
              field(
                "Child care and medical support added to Parent A",
                addedA,
                setAddedA,
                "A court divides these costs equitably. There is no set formula.",
              )}
            {owedByB > 0 &&
              field(
                "Child care and medical support added to Parent B",
                addedB,
                setAddedB,
                "A court divides these costs equitably. There is no set formula.",
              )}
          </div>
        </div>

        <aside className="lg:sticky lg:top-4 lg:self-start">
          <div className="rounded-lg border border-rule bg-cream p-6">
            <div role="status">
              <p className={`${kicker} text-primary`}>Monthly support</p>
              {tooMany ? (
                <p className="mt-3 text-sm">This covers up to {NV_MAX_CHILDREN} children.</p>
              ) : r && ready ? (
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
            {r && ready && (
              <ol className="mt-4 divide-y divide-rule border-t border-rule text-sm">
                {[...lines("Parent A", r.a), ...lines("Parent B", r.b)].map((s) => (
                  <li key={s.label} className="py-2.5">
                    <div className="flex justify-between gap-4">
                      <span>{s.label}</span>
                      <span className="whitespace-nowrap font-medium">{s.amount}</span>
                    </div>
                    <p className="font-mono text-[10px] text-muted-foreground">{s.cite}</p>
                    {s.note && <p className="mt-1 text-xs text-muted-foreground">{s.note}</p>}
                  </li>
                ))}
                {r.a.children > 0 && r.b.children > 0 && (
                  <li className="py-2.5">
                    <div className="flex justify-between gap-4">
                      <span>Difference</span>
                      <span className="font-medium">{money(Math.abs(r.netFromA))}</span>
                    </div>
                    <p className="font-mono text-[10px] text-muted-foreground">NAC 425.115</p>
                  </li>
                )}
              </ol>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
