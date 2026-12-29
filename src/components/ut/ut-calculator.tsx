/** Utah: one table on both parents' income, then a worksheet for where the children live. */
import { useMemo, useState } from "react";
import { ReviewBanner } from "@/components/review-banner";
import {
  calculateUt,
  UT_JOINT_NIGHTS,
  type UtAges,
  type UtCustody,
  type UtParent,
  type UtShare,
} from "@/lib/calc/states/ut/calc";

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

const AGES = ["Under 2", "2 to 3", "4 to 5", "6 to 12"];
const NO_AGES: UtAges = [0, 0, 0, 0];

const START = {
  gross: "",
  alimony: "",
  support: "",
  otherChildren: 0,
  spouseGross: "",
  spousePaid: "",
  premium: "",
  childCare: "",
};
type Form = typeof START;
type TextKey = Exclude<keyof Form, "otherChildren">;
type Kind = "a" | "b" | "joint" | "split";

const toParent = (f: Form): UtParent => ({
  gross: num(f.gross),
  alimony: num(f.alimony),
  support: num(f.support),
  otherChildren: f.otherChildren,
  spouse: { gross: num(f.spouseGross), support: num(f.spousePaid) },
  premium: num(f.premium),
  childCare: num(f.childCare),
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
      {field("gross", "Gross monthly income", "Before taxes. One full-time job at most.")}
      <details className="mt-4">
        <summary className="cursor-pointer text-sm underline decoration-rule underline-offset-2">
          Other children, earlier orders
        </summary>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {field("alimony", "Alimony ordered earlier and paid, monthly")}
          {field("support", "Child support ordered earlier, monthly", "For other children.")}
          <Count
            label="Other children at home with a current spouse"
            from={0}
            to={6}
            value={form.otherChildren}
            set={(otherChildren) => set({ ...form, otherChildren })}
          />
          {form.otherChildren > 0 && (
            <>
              {field("spouseGross", "The spouse's gross monthly income")}
              {field("spousePaid", "Support or alimony the spouse pays, monthly")}
            </>
          )}
        </div>
      </details>
      <details className="mt-3">
        <summary className="cursor-pointer text-sm underline decoration-rule underline-offset-2">
          Health premium and child care paid
        </summary>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {field(
            "premium",
            "Health premium for the children, monthly",
            "The children's part only.",
          )}
          {field("childCare", "Work-related child care, monthly", "What it really costs.")}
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

const incomeLine = (name: string, s: UtShare): Line => ({
  label: `${name}, adjusted income`,
  cite: "81-6-204",
  amount: money(s.adjusted),
  note: s.otherChildren > 0 ? `${money(s.otherChildren)} came off for other children.` : undefined,
});

export function UtCalculator() {
  const [a, setA] = useState(START);
  const [b, setB] = useState(START);
  const [children, setChildren] = useState(1);
  const [kind, setKind] = useState<Kind>("a");
  const [nights, setNights] = useState("182.5");
  const [withA, setWithA] = useState(1);
  const [from2027, setFrom2027] = useState(true);
  const [ages, setAges] = useState<UtAges>(NO_AGES);

  const r = useMemo(() => {
    const custody: UtCustody =
      kind === "joint"
        ? { kind, nightsWithA: num(nights) }
        : kind === "split"
          ? { kind, withA }
          : { kind: "sole", with: kind };
    return calculateUt({
      a: toParent(a),
      b: toParent(b),
      children,
      custody,
      careAges: from2027 ? ages : undefined,
    });
  }, [a, b, children, kind, nights, withA, from2027, ages]);

  const ready = r.combined > 0;
  const name = (w: "a" | "b") => (w === "a" ? "Parent A" : "Parent B");
  const other = (w: "a" | "b") => (w === "a" ? "Parent B" : "Parent A");
  const young = ages.reduce((s, n) => s + n, 0);
  const pickChildren = (n: number) => {
    setChildren(n);
    setAges(NO_AGES);
    setWithA(1);
    if (n < 2 && kind === "split") setKind("a");
  };

  const lines: Line[] = [
    incomeLine("Parent A", r.a),
    incomeLine("Parent B", r.b),
    {
      label: `Base amount, ${kids(children)}`,
      cite: "81-6-304",
      amount: money(r.base),
      note: r.base
        ? `On ${money(r.combined)} a month together. Parent A's share is ${r.a.percent}%, ${money(r.a.share)}. Parent B's is ${r.b.percent}%, ${money(r.b.share)}.`
        : "The table has no amount for incomes this low.",
    },
  ];
  if (r.fewer) {
    const over = r.fewer.nights - 110;
    lines.push({
      label: `${name(r.fewer.who)}'s ${r.fewer.nights} nights`,
      cite: "81-6-206",
      amount: `−${money(r.fewer.first + r.fewer.second)}`,
      note:
        `Comes off their share: ${money(r.fewer.first)} for ${Math.min(20, over)} nights over 110` +
        (r.fewer.second > 0 ? ` and ${money(r.fewer.second)} for ${over - 20} over 130.` : "."),
    });
  }
  if (r.split)
    lines.push({
      label: "For the children with the other parent",
      cite: "81-6-207",
      amount: money(Math.abs(r.split.a - r.split.b)),
      note: `Parent A owes ${money(r.split.a)}. Parent B owes ${money(r.split.b)}. This is the difference.`,
    });
  if (r.payer) {
    const p = r.payer === "a" ? r.a : r.b;
    const sole = kind === "a" || kind === "b";
    lines.push({
      label: "Base child support award",
      cite: sole ? "81-6-205" : r.split ? "81-6-207" : "81-6-206",
      amount: money(r.award),
      note: !sole
        ? undefined
        : p.atMinimum
          ? "Raised to the $30 minimum."
          : p.usedLow
            ? "From the low income table."
            : undefined,
    });
  }
  if (r.care > 0)
    lines.push({
      label: `Minimal child care award, ${kids(young)}`,
      cite: "81-6-209, -306",
      amount: money(r.care),
      note: "A court can change it, or set it at zero when there will be no child care costs.",
    });

  return (
    <div className="text-ink">
      <ReviewBanner code="UT" />
      <div className="border-b border-rule bg-cream">
        <div className="mx-auto max-w-6xl px-6 py-6">
          <a href="/" className={`${kicker} text-muted-foreground hover:text-primary`}>
            ← All calculators
          </a>
          <p className={`mt-3 ${kicker} text-primary`}>Utah · Utah Code § 81-6</p>
          <h1 className="mt-2 font-serif text-3xl">Utah child support</h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink/80">
            Utah looks up one amount for both parents' income together and splits it by share. Where
            the children live decides the rest.{" "}
            <a href="/ut/how-it-works" className={link}>
              How it works
            </a>{" "}
            ·{" "}
            <a href="/ut/about" className={link}>
              About
            </a>
          </p>
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl gap-8 px-6 py-8 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Count label="Children" from={1} to={10} value={children} set={pickChildren} />
            <label className="text-sm font-medium">
              Where the children live
              <select
                value={kind}
                onChange={(e) => setKind(e.target.value as Kind)}
                className={box}
              >
                <option value="a">With Parent A</option>
                <option value="b">With Parent B</option>
                <option value="joint">With both, 111 nights or more each</option>
                {children > 1 && <option value="split">Some with each parent</option>}
              </select>
            </label>
            {kind === "joint" && (
              <label className="text-sm font-medium">
                Overnights a year with Parent A
                <input
                  inputMode="decimal"
                  value={nights}
                  onChange={(e) => setNights(e.target.value)}
                  className={box}
                />
                <span className="mt-1 block text-xs font-normal text-muted-foreground">
                  Out of 365. Enter 182.5 for an equal schedule.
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
          <ParentFields name="Parent A" form={a} set={setA} />
          <ParentFields name="Parent B" form={b} set={setB} />
          <fieldset className="border-t border-rule pt-5">
            <legend className="pr-3 font-serif text-lg">Child care award</legend>
            <label className="block text-sm font-medium">
              Order entered or changed on or after January 1, 2027?
              <select
                value={from2027 ? "yes" : "no"}
                onChange={(e) => setFrom2027(e.target.value === "yes")}
                className={box}
              >
                <option value="yes">Yes</option>
                <option value="no">No</option>
              </select>
            </label>
            {from2027 && (
              <>
                <p className="mt-4 text-sm font-medium">Children under 13, by age</p>
                <div className="mt-2 grid grid-cols-2 gap-4 sm:grid-cols-4">
                  {AGES.map((label, i) => (
                    <Count
                      key={label}
                      label={label}
                      from={0}
                      to={children - young + ages[i]}
                      value={ages[i]}
                      set={(n) => setAges(ages.map((v, j) => (j === i ? n : v)) as UtAges)}
                    />
                  ))}
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  Leave at 0 if there will be no child care costs.
                </p>
              </>
            )}
          </fieldset>
        </div>

        <aside className="lg:sticky lg:top-4 lg:self-start">
          <div className="rounded-lg border border-rule bg-cream p-6">
            <div role="status">
              <p className={`${kicker} text-primary`}>Monthly support</p>
              {!ready ? (
                <p className="mt-3 text-sm text-muted-foreground">
                  Enter income to see the calculation.
                </p>
              ) : !r.jointAllowed ? (
                <p className="mt-3 text-sm text-muted-foreground">
                  The joint worksheet needs at least {UT_JOINT_NIGHTS} nights a year with each
                  parent. With fewer, choose the parent the children live with.
                </p>
              ) : (
                <>
                  <p className="mt-2 font-serif text-4xl">
                    {money(r.total)}
                    <span className="text-base text-muted-foreground">/mo</span>
                  </p>
                  <p className="mt-1 text-sm font-medium text-primary">
                    {r.payer ? `${name(r.payer)} pays ${other(r.payer)}` : "No support owed"}
                  </p>
                  {r.care > 0 && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      {money(r.award)} child support and {money(r.care)} for child care.
                    </p>
                  )}
                  {r.careBarred && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      No child care award is added when support comes from the low income table.
                    </p>
                  )}
                  {r.shared.from && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      Separately, premiums and actual child care are split in half.{" "}
                      {name(r.shared.from)} owes {other(r.shared.from)} {money(r.shared.amount)} a
                      month for those.
                      {r.care > 0 && num(a.childCare) + num(b.childCare) > 0
                        ? " The statute does not say how that fits with the child care award."
                        : ""}
                    </p>
                  )}
                  {(r.overTop || children > 6) && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      The table stops at $100,000 a month together and at six children. This uses
                      its last figure, which is the least a court can order.
                    </p>
                  )}
                </>
              )}
            </div>
            {ready && r.jointAllowed && (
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
