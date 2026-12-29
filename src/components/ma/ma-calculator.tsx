/** Massachusetts: weekly gross income, Table A for one child, then number, age, share and child care. */
import { useMemo, useState } from "react";
import { ReviewBanner } from "@/components/review-banner";
import { calculateMa, type MaParent } from "@/lib/calc/states/ma/calc";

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
  gross: "",
  health: "",
  dental: "",
  otherSupport: "",
  benefit: "",
};
type Form = typeof START;
type Amount = keyof Form;

const toParent = (f: Form): MaParent => ({
  gross: num(f.gross),
  health: num(f.health),
  dental: num(f.dental),
  otherSupport: num(f.otherSupport),
  benefit: num(f.benefit),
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
        {field("gross", "Gross weekly income", "Before taxes.")}
        {field("health", "Health insurance this parent pays, weekly", "One person or family.")}
      </div>
      <details className="mt-4">
        <summary className="cursor-pointer text-sm underline decoration-rule underline-offset-2">
          Dental, other support and Social Security
        </summary>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {field("dental", "Dental and vision insurance, weekly", "Plans that cover the children.")}
          {field(
            "otherSupport",
            "Support paid for others, weekly",
            "Children or a spouse outside this case.",
          )}
          {field(
            "benefit",
            "Social Security for the children, sent to this parent, weekly",
            "Because a parent retired or is disabled.",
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
const whole = (n: number) => `${Math.round(n * 100)}%`;
export function MaCalculator() {
  const [a, setA] = useState(START);
  const [b, setB] = useState(START);
  const [under, setUnder] = useState(1);
  const [over, setOver] = useState(0);
  const [underB, setUnderB] = useState(1);
  const [overB, setOverB] = useState(0);
  const [living, setLiving] = useState<"a" | "b" | "shared" | "split">("a");
  const [benefitFrom, setBenefitFrom] = useState<"a" | "b">("b");
  const [care, setCare] = useState<string[]>(Array(10).fill(""));
  const split = living === "split";
  const count = Math.min(5, under + over + (split ? underB + overB : 0));

  const r = useMemo(() => {
    const costs = (from: number) =>
      [0, 1, 2, 3, 4].map((k) => (k < count ? num(care[2 * k + from]) : 0));
    return calculateMa({
      a: { ...toParent(a), childCare: costs(0) },
      b: { ...toParent(b), childCare: costs(1) },
      box: living === "shared" ? 1 : split ? 3 : 2,
      home: living === "b" ? "b" : "a",
      under18: under,
      over18: over,
      under18B: underB,
      over18B: overB,
      benefitFrom: num(a.benefit) + num(b.benefit) > 0 ? benefitFrom : undefined,
    });
  }, [a, b, living, split, count, under, over, underB, overB, benefitFrom, care]);
  const ready = num(a.gross) + num(b.gross) + num(a.benefit) + num(b.benefit) > 0 && count > 0;
  const me = r.payer;
  const who = name(me);

  const to = r.recipient;
  const lines: Line[] = [
    {
      label: "Both parents' available income, a week",
      cite: "Line 3b",
      amount: money(r.combined),
      note: `Parent A ${money(r.available.a)} (${whole(r.share.a)}), Parent B ${money(r.available.b)} (${whole(r.share.b)}).`,
    },
    {
      label: "The amount for one child",
      cite: "Table A",
      amount: money(r.oneChild),
      note: r.above > 0 ? "Table A stops at $8,654 a week together." : undefined,
    },
    {
      label: split ? `For the children with ${name(to)}` : "For all the children",
      cite: "Tables B and C",
      amount: money(r.adjusted[to]),
      note: r.older[to] > 0 ? `${money(r.older[to])} off for ages 18 and up.` : undefined,
    },
    {
      label: `${name(r.payor)}'s share`,
      cite: "Line 5c",
      amount: money(r.otherShare[to]),
      note: r.available[r.payor] <= 391 ? "At $391 a week or less this is $15 to $33." : undefined,
    },
  ];
  if (r.careShare[to] > 0)
    lines.push({
      label: `${name(r.payor)}'s share of child care`,
      cite: "Line 6b",
      amount: money(r.careShare[to]),
    });
  if (r.settled[to] < r.owed[to])
    lines.push({
      label: "Brought down for unequal incomes",
      cite: "Line 6e",
      amount: money(r.settled[to]),
    });
  if (r.settled[r.payor] > 0)
    lines.push({
      label: `Less ${name(to)}'s share, the other way`,
      cite: "Line 6g",
      amount: money(r.settled[r.payor]),
    });
  if (r.disparity && r.before !== r.net)
    lines.push({
      label:
        r.before < r.net ? "Brought down for unequal incomes" : "Raised to the low-income amount",
      cite: "Line 7b",
      amount: money(r.before),
    });
  if (r.benefit > 0)
    lines.push({
      label: "Less Social Security already sent for the children",
      cite: "Line 7c",
      amount: money(r.benefit),
    });

  return (
    <div className="text-ink">
      <ReviewBanner code="MA" />
      <div className="border-b border-rule bg-cream">
        <div className="mx-auto max-w-6xl px-6 py-6">
          <a href="/" className={`${kicker} text-muted-foreground hover:text-primary`}>
            ← All calculators
          </a>
          <p className={`mt-3 ${kicker} text-primary`}>Massachusetts · Child Support Guidelines</p>
          <h1 className="mt-2 font-serif text-3xl">Massachusetts child support</h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink/80">
            Massachusetts works by the week and starts from gross income. One amount for the
            children, split by share. These guidelines took effect December 1, 2025.{" "}
            <a href="/ma/how-it-works" className={link}>
              How it works
            </a>{" "}
            ·{" "}
            <a href="/ma/about" className={link}>
              About
            </a>
          </p>
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl gap-8 px-6 py-8 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-medium sm:col-span-2">
              Where the children live
              <select
                value={living}
                onChange={(e) => setLiving(e.target.value as typeof living)}
                className={box}
              >
                <option value="a">Mostly with Parent A (about two thirds)</option>
                <option value="b">Mostly with Parent B (about two thirds)</option>
                <option value="shared">About equally with both</option>
                <option value="split">Some with each parent</option>
              </select>
            </label>
            <Count
              label={split ? "Under 18, with Parent A" : "Children under 18"}
              from={0}
              to={5}
              value={under}
              set={(n) => {
                setUnder(n);
                setOver(Math.min(over, 5 - n));
              }}
            />
            <Count
              label={split ? "18 or older, with Parent A" : "Children 18 or older"}
              from={0}
              to={5 - under}
              value={over}
              set={setOver}
            />
            {split && (
              <>
                <Count
                  label="Under 18, with Parent B"
                  from={0}
                  to={5}
                  value={underB}
                  set={(n) => {
                    setUnderB(n);
                    setOverB(Math.min(overB, 5 - n));
                  }}
                />
                <Count
                  label="18 or older, with Parent B"
                  from={0}
                  to={5 - underB}
                  value={overB}
                  set={setOverB}
                />
              </>
            )}
          </div>
          <ParentFields name="Parent A" form={a} set={setA} />
          <ParentFields name="Parent B" form={b} set={setB} />
          {num(a.benefit) + num(b.benefit) > 0 && (
            <label className="block border-t border-line pt-6 text-sm font-medium">
              Whose retirement or disability is the Social Security from
              <select
                value={benefitFrom}
                onChange={(e) => setBenefitFrom(e.target.value as "a" | "b")}
                className={box}
              >
                <option value="a">Parent A&apos;s</option>
                <option value="b">Parent B&apos;s</option>
              </select>
            </label>
          )}
          <details className="border-t border-line pt-6">
            <summary className="cursor-pointer text-sm font-medium">Child care, by child</summary>
            <p className="mt-2 text-xs text-muted-foreground">
              What each parent pays a week so they can work, after any subsidy. Up to $430 a child
              counts.
            </p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {care.slice(0, count * 2).map((value, k) => (
                <label key={k} className="text-sm font-medium">
                  Child {Math.floor(k / 2) + 1}, paid by Parent {k % 2 ? "B" : "A"}
                  <input
                    inputMode="decimal"
                    value={value}
                    onChange={(e) =>
                      setCare(care.map((old, j) => (j === k ? e.target.value : old)))
                    }
                    placeholder="0"
                    className={box}
                  />
                </label>
              ))}
            </div>
          </details>
        </div>

        <aside className="lg:sticky lg:top-4 lg:self-start">
          <div className="rounded-lg border border-rule bg-cream p-6">
            <div role="status">
              <p className={`${kicker} text-primary`}>Weekly support</p>
              {!ready ? (
                <p className="mt-3 text-sm text-muted-foreground">
                  Enter income to see the calculation.
                </p>
              ) : (
                <>
                  <p className="mt-2 font-serif text-4xl">
                    {money(r.support)}
                    <span className="text-base text-muted-foreground">/week</span>
                  </p>
                  <p className="mt-1 text-sm font-medium text-primary">
                    {r.support > 0 ? `${who} pays ${name(other(me))}` : "No support owed"}
                  </p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    A week. About {money((r.support * 52) / 12)} a month.
                    {r.above > 0 &&
                      " This is the least. Income above $450,000 a year is up to the court."}
                  </p>
                  {r.hardship && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      That is {whole(r.ofIncome)} of {name(r.payor)}&apos;s available income. At
                      40% or more, a substantial hardship is presumed and the court may set less (§
                      IV.C).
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
