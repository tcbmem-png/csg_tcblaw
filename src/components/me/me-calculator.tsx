/** Maine: yearly gross income, one weekly amount per child from the closest table row, split by whole percent. */
import { useMemo, useState } from "react";
import { ReviewBanner } from "@/components/review-banner";
import { calculateMe, type MeCare, type MeParent } from "@/lib/calc/states/me/calc";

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
  childCare: "",
  medical: "",
  otherChildren: 0,
  spousalPaid: "",
  otherSupport: "",
};
type Form = typeof START;
type Amount = Exclude<keyof Form, "otherChildren">;

const toParent = (f: Form): MeParent => ({
  gross: num(f.gross),
  health: num(f.health),
  childCare: num(f.childCare),
  medical: num(f.medical),
  spousalPaid: num(f.spousalPaid),
  otherSupport: num(f.otherSupport),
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
        {field("gross", "Gross yearly income", "Before taxes. For weekly pay, times 52.")}
        {field("health", "Weekly health insurance this parent pays", "The children's part.")}
        {field(
          "childCare",
          "Weekly child care this parent pays",
          "Children under 12, for work or school.",
        )}
        {field(
          "medical",
          "Weekly medical costs this parent pays",
          "Regular, uninsured, over $250 a year.",
        )}
      </div>
      <details className="mt-4">
        <summary className="cursor-pointer text-sm underline decoration-rule underline-offset-2">
          Other children and other support
        </summary>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Count
            label="Other children living with this parent"
            from={0}
            to={6}
            value={form.otherChildren}
            set={(otherChildren) => set({ ...form, otherChildren })}
          />
          {field(
            "otherSupport",
            "Yearly support paid for other children",
            "By order, or paid by choice.",
          )}
          {field("spousalPaid", "Yearly support paid to a former spouse", "From an earlier order.")}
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
export function MeCalculator() {
  const [a, setA] = useState(START);
  const [b, setB] = useState(START);
  const [children, setChildren] = useState(1);
  const [care, setCare] = useState<MeCare>("a");
  const [withA, setWithA] = useState(1);

  const r = useMemo(
    () => calculateMe({ a: toParent(a), b: toParent(b), care, children, withA }),
    [a, b, care, children, withA],
  );
  const ready = num(a.gross) + num(b.gross) > 0;
  const me = r.payer;
  const who = name(me);

  const to = r.payee;
  const higher = r.kind === "equal" ? r.higher : me;
  const lines: Line[] = [
    {
      label: "Both parents' income",
      cite: "Line 7",
      amount: money(r.combined),
      note: `A year. Parent A ${money(r.income.a)} (${r.percent.a}%), Parent B ${money(r.income.b)} (${r.percent.b}%).${r.forOthers > 0 ? ` ${money(r.forOthers)} came off for other children.` : ""}`,
    },
    {
      label: r.kind === "split" ? `Table amount for the children with ${name(to)}` : "Table amount",
      cite: "Line 9",
      amount: money(r.basic),
      note: r.high
        ? "The table stops at $400,000. The court can order more."
        : r.each > 0
          ? `${money(r.each)} a week for each child.`
          : "The table starts at $16,800 together.",
    },
  ];
  if (r.kind !== "equal" && r.costs > 0 && r.total > r.basic)
    lines.push({
      label: "With insurance, child care and medical",
      cite: "Line 13",
      amount: money(r.total),
    });
  if (r.lowered !== undefined && r.owed === r.lowered)
    lines.push({
      label: `${name(higher)}'s low-income amount`,
      cite: "§ 2006(5)(C)",
      amount: money(r.owed),
      note: r.poor
        ? "10% of weekly income, below $16,800 a year. No costs are added."
        : `The table's reserve is ${money(r.reserveEach)} for each child on this parent's income alone${r.kind !== "equal" && r.costs > 0 ? ", plus a share of the costs" : ""}.`,
    });
  else if (r.kind !== "equal")
    lines.push({
      label: `${who}'s share`,
      cite: "Line 14b",
      amount: money(r.normal),
      note:
        r.lowered !== undefined
          ? "Less than the low-income amount, so this one counts."
          : undefined,
    });
  if (r.kind === "equal" && !r.equalIncome)
    lines.push({
      label: "Equal care amount",
      cite: "Lines 15 to 20",
      amount: money(r.obligation),
      note: `The smaller of ${money(r.owed)}, as if the children lived with ${name(other(higher))}, and ${money(r.mine - r.theirs)}, the gap between the shares of one and a half times the table.`,
    });
  if (r.kind === "equal" && r.costs > 0)
    lines.push({
      label: "Evening out the costs",
      cite: "Line 21",
      amount: money(r.adjust),
      note: `${name(higher)}'s part of the costs is ${Math.round(r.costShare * 100)}%.`,
    });
  if (r.own > 0)
    lines.push({
      label: `Costs ${who} already pays`,
      cite: "Line 14b",
      amount: `-${money(r.own)}`,
    });
  if (r.back > 0)
    lines.push({
      label: `Less ${name(to)}'s share, the other way`,
      cite: "§ 2006(5)(E)",
      amount: `-${money(r.back)}`,
    });

  return (
    <div className="text-ink">
      <ReviewBanner code="ME" />
      <div className="border-b border-rule bg-cream">
        <div className="mx-auto max-w-6xl px-6 py-6">
          <a href="/" className={`${kicker} text-muted-foreground hover:text-primary`}>
            ← All calculators
          </a>
          <p className={`mt-3 ${kicker} text-primary`}>Maine · 19-A M.R.S. § 2006</p>
          <h1 className="mt-2 font-serif text-3xl">Maine child support</h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink/80">
            Maine adds both gross incomes, finds the closest row in its table, and splits the weekly
            amount by share.{" "}
            <a href="/me/how-it-works" className={link}>
              How it works
            </a>{" "}
            ·{" "}
            <a href="/me/about" className={link}>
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
                value={care}
                onChange={(e) => {
                  const to = e.target.value as MeCare;
                  setCare(to);
                  if (to === "split" && children < 2) setChildren(2);
                }}
                className={box}
              >
                <option value="a">Mostly with Parent A</option>
                <option value="b">Mostly with Parent B</option>
                <option value="equal">About equal care by both</option>
                <option value="split">Some with each parent</option>
              </select>
            </label>
            <Count
              label="Children"
              from={care === "split" ? 2 : 1}
              to={6}
              value={children}
              set={(n) => {
                setChildren(n);
                setWithA(Math.max(1, Math.min(withA, n - 1)));
              }}
            />
            {care === "split" && (
              <Count
                label="How many live with Parent A"
                from={1}
                to={children - 1}
                value={withA}
                set={setWithA}
              />
            )}
          </div>
          <ParentFields name="Parent A" form={a} set={setA} />
          <ParentFields name="Parent B" form={b} set={setB} />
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
                  {r.kind === "equal" && r.equalIncome && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      With equal care and equal income, neither parent owes basic support. Costs are
                      split in half (§ 2006(5)(D)).
                    </p>
                  )}
                  {r.stateTool !== undefined && r.stateTool !== r.support && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      The state&apos;s calculator would show {money(r.stateTool)}. It uses the
                      low-income amount even when that is higher. The statute doesn&apos;t.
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
