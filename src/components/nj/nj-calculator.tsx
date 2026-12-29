/** New Jersey: weekly amounts, the courts' withholding table, one schedule amount, and the sole or shared worksheet. */
import { useMemo, useState } from "react";
import { ReviewBanner } from "@/components/review-banner";
import { calculateNj, NJ_RESERVE, type NjParent } from "@/lib/calc/states/nj/calc";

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
  insurance: "",
  childCare: "",
  tax: "",
  claims: "",
  selfEmployed: false,
  nonTaxable: "",
  retirement: "",
  dues: "",
  alimonyReceived: "",
  alimonyPaid: "",
  oldAlimony: false,
  otherChildren: "",
  childBenefit: "",
  extras: "",
};
type Form = typeof START;
type Amount = Exclude<keyof Form, "selfEmployed" | "oldAlimony">;

const toParent = (f: Form): NjParent => ({
  gross: num(f.gross),
  insurance: num(f.insurance),
  childCare: num(f.childCare),
  tax: f.tax.trim() === "" ? undefined : num(f.tax),
  claims: f.claims.trim() === "" ? undefined : num(f.claims),
  nonTaxable: num(f.nonTaxable),
  retirement: num(f.retirement),
  dues: num(f.dues),
  alimonyReceived: num(f.alimonyReceived),
  alimonyPaid: num(f.alimonyPaid),
  otherChildren: num(f.otherChildren),
  childBenefit: num(f.childBenefit),
  extras: num(f.extras),
  selfEmployed: f.selfEmployed,
  oldAlimony: f.oldAlimony,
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
        {field("gross", "Gross weekly income", "Before taxes. Monthly pay divided by 4.3.")}
        {field(
          "insurance",
          "The children's health insurance, weekly",
          "Only the part for these children.",
        )}
        {field(
          "childCare",
          "Child care this parent pays, weekly",
          "Before tax credits. The page takes them off.",
        )}
        {field("otherChildren", "Support for this parent's other children, weekly")}
      </div>
      <details className="mt-4">
        <summary className="cursor-pointer text-sm underline decoration-rule underline-offset-2">
          Taxes, alimony, benefits and other costs
        </summary>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {field("claims", "Children claimed on taxes", "Blank means the first home claims them.")}
          {field("tax", "Weekly tax, if known", "Replaces the courts' table.")}
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.selfEmployed}
              onChange={(e) => set({ ...form, selfEmployed: e.target.checked })}
            />
            Self-employed
          </label>
          {field("nonTaxable", "Income that isn't taxed, weekly")}
          {field("retirement", "Required retirement, weekly")}
          {field("dues", "Required union dues, weekly")}
          {field("alimonyReceived", "Alimony received, weekly")}
          {field("alimonyPaid", "Alimony paid, weekly")}
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.oldAlimony}
              onChange={(e) => set({ ...form, oldAlimony: e.target.checked })}
            />
            Ordered before 2019 and taxed the old way
          </label>
          {field(
            "childBenefit",
            "Benefit paid for the children on this parent's record, weekly",
            "Social Security or similar.",
          )}
          {field(
            "extras",
            "Other regular costs this parent pays, weekly",
            "Health costs over $250 a child a year, or costs the court approved.",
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
const pct = (n: number) => `${n.toFixed(1)}%`;
export function NjCalculator() {
  const [a, setA] = useState(START);
  const [b, setB] = useState(START);
  const [children, setChildren] = useState(1);
  const [nightsB, setNightsB] = useState("");
  const [household, setHousehold] = useState("");
  const [otherAdults, setOtherAdults] = useState("");

  const r = useMemo(
    () =>
      calculateNj({
        a: toParent(a),
        b: toParent(b),
        children,
        nightsB: num(nightsB),
        household: household.trim() === "" ? undefined : num(household),
        otherAdults: num(otherAdults),
      }),
    [a, b, children, nightsB, household, otherAdults],
  );
  const ready = num(a.gross) + num(b.gross) + num(a.nonTaxable) + num(b.nonTaxable) > 0;
  const me = r.payer;
  const who = name(me);

  const share = { [r.away]: r.main.share, [r.home]: 1 - r.main.share } as Record<"a" | "b", number>;
  const lines: Line[] = [
    {
      label: "Both parents' net income, a week",
      cite: "Line 6",
      amount: money(r.main.combined),
      note: `Parent A ${money(r.parents.a.net)} (${pct(share.a * 100)}), Parent B ${money(r.parents.b.net)} (${pct(share.b * 100)}).`,
    },
    {
      label: `The schedule amount for ${kids(children)}`,
      cite: "App. IX-F",
      amount: money(r.main.basic),
    },
  ];
  if (r.shared)
    lines.push({
      label: "Housing in the second home",
      cite: "Shared line 11",
      amount: money(r.main.fixed),
      note: `38% of the amount, for ${pct(r.time * 100)} of the year, times two.`,
    });
  if (r.added > 0)
    lines.push({
      label: "Child care, insurance and other costs",
      cite: r.shared ? "Shared line 20" : "Lines 9 to 12",
      amount: money(r.added),
      note:
        r.care.a + r.care.b > 0
          ? `Child care after tax credits: ${money(r.care.a + r.care.b)}.`
          : undefined,
    });
  lines.push({
    label: `${name(r.away)}'s share`,
    cite: r.shared ? "Shared lines 13 and 21" : "Line 14",
    amount: money(r.shared ? r.main.own + r.added * r.main.share : r.main.own),
  });
  if (r.main.fixed + r.main.variable + r.paid > 0)
    lines.push({
      label: `Credits for ${name(r.away)}`,
      cite: r.shared ? "Shared lines 11, 14 and 27" : "Lines 15 to 20",
      amount: money(r.main.fixed + r.main.variable + r.paid),
      note: [
        r.main.fixed > 0 && `Housing ${money(r.main.fixed)}`,
        r.main.variable > 0 && `Food and travel ${money(r.main.variable)}`,
        r.paid > 0 && `Paid directly ${money(r.paid)}`,
      ]
        .filter(Boolean)
        .join(". "),
    });
  if (r.others)
    lines.push({
      label: "Averaged for other children",
      cite: r.shared ? "Shared lines 30 to 32" : "Lines 22 to 24",
      amount: money(Math.abs(r.guideline)),
      note: `With their support counted: ${money(Math.abs(r.main.order))}. Without: ${money(Math.abs(r.plain.order))}.`,
    });
  if (r.reserve)
    lines.push({
      label: `${name(r.payer)} keeps ${money(NJ_RESERVE)} a week`,
      cite: "App. IX-A ¶¶ 7(h), 20(a)",
      amount: money(r.support),
      note: `Without this step: ${money(Math.abs(r.guideline))}. The court sets at least $5 a week.`,
    });

  return (
    <div className="text-ink">
      <ReviewBanner code="NJ" />
      <div className="border-b border-rule bg-cream">
        <div className="mx-auto max-w-6xl px-6 py-6">
          <a href="/" className={`${kicker} text-muted-foreground hover:text-primary`}>
            ← All calculators
          </a>
          <p className={`mt-3 ${kicker} text-primary`}>New Jersey · Rule 5:6A</p>
          <h1 className="mt-2 font-serif text-3xl">New Jersey child support</h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink/80">
            New Jersey works by the week. One amount for both parents&apos; income after tax, split
            by share, with credit for time and for costs a parent pays directly.{" "}
            <a href="/nj/how-it-works" className={link}>
              How it works
            </a>{" "}
            ·{" "}
            <a href="/nj/about" className={link}>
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
                Leave out vacations and holidays.
              </span>
            </label>
          </div>
          <ParentFields name="Parent A" form={a} set={setA} />
          <ParentFields name="Parent B" form={b} set={setB} />
          {(r.joint != null || r.shared) && (
            <div className="grid gap-4 border-t border-line pt-6 sm:grid-cols-2">
              <label className="text-sm font-medium">
                People in {name(r.home)}&apos;s home
                <input
                  inputMode="numeric"
                  value={household}
                  onChange={(e) => setHousehold(e.target.value)}
                  placeholder={String(children + 1)}
                  className={box}
                />
              </label>
              <label className="text-sm font-medium">
                Other adults&apos; net income there, weekly
                <input
                  inputMode="decimal"
                  value={otherAdults}
                  onChange={(e) => setOtherAdults(e.target.value)}
                  placeholder="0"
                  className={box}
                />
              </label>
            </div>
          )}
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
                  </p>
                  {r.joint != null && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      {name(r.home)}&apos;s home would have under {money(r.threshold)} a week, so
                      the sole parenting worksheet is used (App. IX-A ¶ 14(e)). The shared worksheet
                      would say {name(r.joint >= 0 ? r.away : r.home)} pays{" "}
                      {money(Math.abs(r.joint))}.
                    </p>
                  )}
                  {r.creditOptional && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      The {money(r.main.variable)} credit for time is up to the court here, because{" "}
                      {name(r.home)}&apos;s home would have under {money(r.threshold)} a week.
                    </p>
                  )}
                  {r.courtOnly && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      Under $180 a week together, the court sets the amount, between $5 and{" "}
                      {money(r.lowest)}.
                    </p>
                  )}
                  {r.quick !== r.order && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      The state&apos;s QuickCalc would say about {money(Math.abs(r.quick))}
                      {r.quick < 0 !== r.order < 0 && r.quick !== 0
                        ? `, paid by ${name(r.quick < 0 ? r.home : r.away)}`
                        : ""}
                      . It reads the schedule a row lower
                      {r.joint != null ? " and skips the household test" : ""}.
                    </p>
                  )}
                  {r.aboveNet && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      The schedule stops at $3,600 a week together. This is the least. The court
                      must add to it (App. IX-F).
                    </p>
                  )}
                  {r.aboveGross && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      The courts&apos; tax table stops at $5,800 a week. Past it this page carries
                      on at the last rate. If you know the tax, enter it.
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
