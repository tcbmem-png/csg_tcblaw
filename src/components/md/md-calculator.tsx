/** Maryland: one schedule on both parents' income, then Worksheet A or B by nights. */
import { useMemo, useState } from "react";
import { ReviewBanner } from "@/components/review-banner";
import {
  calculateMd,
  MD_SHARED_NIGHTS,
  type MdCustody,
  type MdParent,
  type MdShare,
} from "@/lib/calc/states/md/calc";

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
  support: "",
  alimonyPaid: "",
  otherChildren: 0,
  childCare: "",
  insurance: "",
  extra: "",
};
type Form = typeof START;
type TextKey = Exclude<keyof Form, "otherChildren">;
type Who = "a" | "b";
type Kind = Who | "shared";

const toParent = (f: Form, alimonyHere: number): MdParent => ({
  income: num(f.income),
  support: num(f.support),
  alimonyPaid: num(f.alimonyPaid),
  alimonyHere,
  otherChildren: f.otherChildren,
  childCare: num(f.childCare),
  insurance: num(f.insurance),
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
      {field("income", "Actual monthly income", "From every source, before taxes.")}
      <details className="mt-4">
        <summary className="cursor-pointer text-sm underline decoration-rule underline-offset-2">
          Other children, support already paid
        </summary>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {field("support", "Child support paid under an earlier order, monthly")}
          {field("alimonyPaid", "Alimony already being paid, monthly")}
          <Count
            label="Other children at home"
            hint="More than 92 nights a year, and not part of this case."
            from={0}
            to={6}
            value={form.otherChildren}
            set={(otherChildren) => set({ ...form, otherChildren })}
          />
        </div>
      </details>
      <details className="mt-3">
        <summary className="cursor-pointer text-sm underline decoration-rule underline-offset-2">
          Costs this parent pays for the children
        </summary>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {field("childCare", "Work-related child care, monthly")}
          {field("insurance", "Health insurance for the children, monthly")}
          {field(
            "extra",
            "Other costs, monthly",
            "Uninsured medical over $250 a year. Special schooling and travel between homes, by agreement or order.",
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

const incomeLine = (name: string, s: MdShare): Line => ({
  label: `${name}, adjusted income`,
  cite: "12-201",
  amount: money(s.adjusted),
  note: s.otherChildren > 0 ? `${money(s.otherChildren)} came off for other children.` : undefined,
});

const name = (w: Who) => (w === "a" ? "Parent A" : "Parent B");
const other = (w: Who) => (w === "a" ? "Parent B" : "Parent A");

export function MdCalculator() {
  const [a, setA] = useState(START);
  const [b, setB] = useState(START);
  const [children, setChildren] = useState(1);
  const [kind, setKind] = useState<Kind>("a");
  const [nights, setNights] = useState("182.5");
  const [alimony, setAlimony] = useState("");
  const [alimonyFrom, setAlimonyFrom] = useState<Who>("a");

  const r = useMemo(() => {
    const custody: MdCustody =
      kind === "shared" ? { kind, nightsWithA: num(nights) } : { kind: "primary", with: kind };
    const moved = alimonyFrom === "a" ? -num(alimony) : num(alimony);
    return calculateMd({
      a: toParent(a, moved),
      b: toParent(b, -moved || 0),
      children,
      custody,
    });
  }, [a, b, children, kind, nights, alimony, alimonyFrom]);

  const ready = r.combined > 0;
  const lines: Line[] = [
    incomeLine("Parent A", r.a),
    incomeLine("Parent B", r.b),
    {
      label: `Basic amount, ${kids(children)}`,
      cite: "12-204(e)",
      amount: money(r.basic),
      note:
        `On ${money(r.combined)} a month together. Parent A's share is ${r.a.percent}%, Parent B's is ${r.b.percent}%.` +
        (r.atReserve ? " This row is already lowered to leave a parent enough to live on." : ""),
    },
  ];
  if (kind === "shared") {
    lines.push({
      label: "Times one and a half, for two homes",
      cite: "12-204(f)",
      amount: money(r.basic * 1.5),
    });
    for (const w of ["a", "b"] as const)
      lines.push({
        label: `${name(w)} owes for nights with ${other(w)}`,
        cite: "12-204(m)(2)",
        amount: money(r[w].owes),
        note: r[w].added
          ? `Includes ${money(r[w].added)} added for having fewer than 110 nights.`
          : undefined,
      });
    if (r.net)
      lines.push({
        label: "The difference",
        cite: "12-204(m)(3)",
        amount: money(r.net.amount),
      });
    if (r.net && r.net.capped < r.net.amount)
      lines.push({
        label: "Capped",
        cite: "12-204(m)(5)",
        amount: money(r.net.capped),
        note: `${name(r.net.from)} would owe this if the children lived with ${other(r.net.from)}. Shared custody cannot cost more. The state's online calculator shows ${money(r.net.amount)} and leaves the cap to the reader.`,
      });
    if (r.costsOwed)
      lines.push({
        label: `${name(r.costsOwed.from)}'s part of the costs`,
        cite: "12-204(g) to (i)",
        amount: money(r.costsOwed.amount),
        note: `The costs come to ${money(r.costs)}, split by share, less what each parent pays.`,
      });
  } else {
    const p = kind === "a" ? "b" : "a";
    lines.push({
      label: `${name(p)}'s share`,
      cite: "12-204(l)",
      amount: money(r[p].line8 + r[p].paid),
      note: r.costs > 0 ? `Includes a share of ${money(r.costs)} in costs.` : undefined,
    });
    if (r[p].paid > 0)
      lines.push({
        label: `Costs ${name(p)} pays directly`,
        cite: "12-204(l)",
        amount: `−${money(r[p].paid)}`,
      });
  }

  return (
    <div className="text-ink">
      <ReviewBanner code="MD" />
      <div className="border-b border-rule bg-cream">
        <div className="mx-auto max-w-6xl px-6 py-6">
          <a href="/" className={`${kicker} text-muted-foreground hover:text-primary`}>
            ← All calculators
          </a>
          <p className={`mt-3 ${kicker} text-primary`}>Maryland · Family Law § 12-204</p>
          <h1 className="mt-2 font-serif text-3xl">Maryland child support</h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink/80">
            Maryland looks up one amount for both parents' income together and splits it by share.
            At 92 nights with each parent, the nights count too.{" "}
            <a href="/md/how-it-works" className={link}>
              How it works
            </a>{" "}
            ·{" "}
            <a href="/md/about" className={link}>
              About
            </a>
          </p>
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl gap-8 px-6 py-8 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Count label="Children" from={1} to={10} value={children} set={setChildren} />
            <label className="text-sm font-medium">
              Where the children live
              <select
                value={kind}
                onChange={(e) => setKind(e.target.value as Kind)}
                className={box}
              >
                <option value="a">With Parent A</option>
                <option value="b">With Parent B</option>
                <option value="shared">With both, 92 nights or more each</option>
              </select>
            </label>
            {kind === "shared" && (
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
          </div>
          <ParentFields name="Parent A" form={a} set={setA} />
          <ParentFields name="Parent B" form={b} set={setB} />
          <details className="border-t border-rule pt-5">
            <summary className="cursor-pointer text-sm underline decoration-rule underline-offset-2">
              Alimony awarded in this case
            </summary>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Money label="Alimony, monthly" value={alimony} set={setAlimony} />
              <label className="text-sm font-medium">
                Who pays it
                <select
                  value={alimonyFrom}
                  onChange={(e) => setAlimonyFrom(e.target.value as Who)}
                  className={box}
                >
                  <option value="a">Parent A</option>
                  <option value="b">Parent B</option>
                </select>
              </label>
            </div>
          </details>
        </div>

        <aside className="lg:sticky lg:top-4 lg:self-start">
          <div className="rounded-lg border border-rule bg-cream p-6">
            <div role="status">
              <p className={`${kicker} text-primary`}>Monthly support</p>
              {!ready ? (
                <p className="mt-3 text-sm text-muted-foreground">
                  Enter income to see the calculation.
                </p>
              ) : !r.sharedAllowed ? (
                <p className="mt-3 text-sm text-muted-foreground">
                  Shared custody needs at least {MD_SHARED_NIGHTS} nights a year with each parent.
                  With fewer, choose the parent the children live with.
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
                  {r.turned && r.payer && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      {other(r.payer)} already pays more in costs than their whole share. The
                      worksheet has {name(r.payer)} pay the difference back.
                    </p>
                  )}
                  {(r.overTop || children > 6) && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      The schedule stops at $30,000 a month together and at six children. This uses
                      its last figure. Above that income, a court decides the amount.
                    </p>
                  )}
                </>
              )}
            </div>
            {ready && r.sharedAllowed && (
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
