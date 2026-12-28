import { useMemo, useState } from "react";
import { incomeShares } from "@/lib/calc/core/income-shares";
import type { IncomeSharesSpec } from "@/lib/calc/core/spec";
import type { IncomeSharesInputs } from "@/lib/calc/core/types";
import { ReviewBanner } from "@/components/review-banner";

/**
 * Generic income-shares calculator UI, driven entirely by a StateSpec through
 * core/income-shares. Reused by every income_shares_gross state (AR now;
 * AL/GA next). State-specific text comes in via `meta`; the math comes from
 * the spec. No per-state components needed.
 */
export interface IncomeSharesStateMeta {
  code: string;
  name: string;
  modelLabel: string;
  /** Short citation line under the kicker. */
  cite: string;
  effectiveDate?: string;
  /** One-line description of how this state's parenting adjustment works. */
  parentingNote?: string;
}

type Tab = "inputs" | "worksheet";
type PaidBy = "parent_a" | "parent_b" | "split_pro_rata";

interface FormState {
  grossA: string;
  grossB: string;
  numChildren: number;
  parentingType: "standard" | "equal" | "custom";
  payor: "parent_a" | "parent_b";
  daysA: string;
  daysB: string;
  health: string;
  healthPaidBy: PaidBy;
  childcare: string;
  childcarePaidBy: PaidBy;
  medical: string;
  medicalPaidBy: PaidBy;
  deviation: string;
  deviationDir: "increase" | "decrease";
  /** Per-parent net-mode deduction amounts, keyed by deduction id. */
  dedA: Record<string, string>;
  dedB: Record<string, string>;
}

const A_LABEL = "Parent A";
const B_LABEL = "Parent B";

/** Humanized labels for the income_shares_net deduction ids (FL § 61.30(3)). */
const DEDUCTION_LABELS: Record<string, string> = {
  federal_income_tax: "Federal income tax (actual, from return/affidavit)",
  fica_or_self_employment_tax: "FICA / self-employment tax (actual)",
  mandatory_union_dues: "Mandatory union dues",
  mandatory_retirement: "Mandatory retirement",
  health_insurance_obligor_not_children:
    "Health insurance — this parent only (not the children's)",
  court_ordered_support_other_children_actually_paid:
    "Court-ordered support for other children (actually paid)",
  spousal_support_paid: "Spousal support paid",
};
const dedLabel = (id: string): string =>
  DEDUCTION_LABELS[id] ?? id.replace(/_/g, " ");

const num = (s: string): number => {
  const n = Number(s.replace(/[^0-9.]/g, ""));
  return Number.isFinite(n) ? n : 0;
};
const money = (n: number): string =>
  "$" + Math.round(n).toLocaleString("en-US");
const pct = (n: number): string => (n * 100).toFixed(1) + "%";

const CORRECTING = "This option is being corrected, so no number is shown.";

/**
 * Parenting arrangements that are switched off because they gave wrong numbers
 * (found 2026-12-28). Returns what to tell the user, or null when the
 * arrangement is safe to calculate.
 *  - FL equal: the screen sends no overnights, so the 73-night shared-time
 *    formula never ran and the sole-custody amount was shown.
 *  - FL custom below 73 nights: the payor was always Parent A, even when
 *    Parent A had most of the overnights.
 *  - AR custom: any parent at 183+ nights was treated as equal time.
 *  - AL/LA custom: the overnights were ignored and Parent A always paid.
 */
export function pausedArrangement(
  code: string,
  parentingType: "standard" | "equal" | "custom",
  daysA: number,
  daysB: number,
): string | null {
  if (code === "FL") {
    if (parentingType === "equal") {
      return `${CORRECTING} For equal time, choose Custom and enter 182 and 183 overnights.`;
    }
    if (parentingType === "custom") {
      if (daysA + daysB <= 0) return "Enter each parent's overnights to see the calculated order.";
      if (daysA > daysB && daysB < 73) {
        return `${CORRECTING} Choose Standard and pick Parent B as the paying parent.`;
      }
    }
    return null;
  }
  if (parentingType === "custom" && (code === "AR" || code === "AL" || code === "LA")) {
    return `${CORRECTING} Standard and Approximately equal still work.`;
  }
  return null;
}

export function IncomeSharesCalculator({
  spec,
  meta,
}: {
  spec: IncomeSharesSpec;
  meta: IncomeSharesStateMeta;
}) {
  const maxChildren = spec.schedule.maxChildren;
  const netMode = spec.model === "income_shares_net";
  const netDeductionIds = spec.netIncome?.deductions ?? [];
  // cross_credit (GA) designates a noncustodial parent in every parenting mode.
  const crossCredit = spec.parenting.model === "cross_credit";
  const [tab, setTab] = useState<Tab>("inputs");
  const [f, setF] = useState<FormState>({
    grossA: "",
    grossB: "",
    numChildren: 1,
    parentingType: "standard",
    payor: "parent_a",
    daysA: "",
    daysB: "",
    health: "",
    healthPaidBy: "parent_b",
    childcare: "",
    childcarePaidBy: "parent_b",
    medical: "",
    medicalPaidBy: "split_pro_rata",
    deviation: "",
    deviationDir: "increase",
    dedA: {},
    dedB: {},
  });
  const set = (patch: Partial<FormState>) => setF((p) => ({ ...p, ...patch }));

  const inputs: IncomeSharesInputs = useMemo(() => {
    const addOns = [
      { id: "health_insurance", monthly: num(f.health), paidBy: f.healthPaidBy },
      {
        id: "work_related_childcare",
        monthly: num(f.childcare),
        paidBy: f.childcarePaidBy,
      },
      { id: "uninsured_medical", monthly: num(f.medical), paidBy: f.medicalPaidBy },
    ].filter((a) => a.monthly > 0);
    const directDeviations =
      num(f.deviation) > 0
        ? [
            {
              id: "deviation",
              amount: num(f.deviation),
              direction: f.deviationDir,
            },
          ]
        : [];
    const netDeds = (ded: Record<string, string>) =>
      netDeductionIds.map((id) => num(ded[id] ?? ""));
    return {
      parentAGrossMonthly: num(f.grossA),
      parentBGrossMonthly: num(f.grossB),
      parentANetDeductions: netMode ? netDeds(f.dedA) : undefined,
      parentBNetDeductions: netMode ? netDeds(f.dedB) : undefined,
      numChildren: f.numChildren,
      parentingType: f.parentingType,
      arpForStandard: f.payor,
      parentADays: f.parentingType === "custom" ? num(f.daysA) : undefined,
      parentBDays: f.parentingType === "custom" ? num(f.daysB) : undefined,
      addOns,
      directDeviations,
    };
  }, [f, netMode, netDeductionIds]);

  const out = useMemo(() => incomeShares(spec, inputs), [spec, inputs]);
  const hasIncome = inputs.parentAGrossMonthly + inputs.parentBGrossMonthly > 0;
  const paused = pausedArrangement(
    meta.code,
    f.parentingType,
    num(f.daysA),
    num(f.daysB),
  );
  const isOff = (t: FormState["parentingType"]) =>
    pausedArrangement(meta.code, t, 182, 183) !== null;

  const directionLabel = (d: string): string =>
    d === "parent_a_to_b"
      ? `${A_LABEL} pays ${B_LABEL}`
      : d === "parent_b_to_a"
        ? `${B_LABEL} pays ${A_LABEL}`
        : "No support owed";

  return (
    <div>
      <ReviewBanner code={meta.code} />
      <div className="border-b border-rule bg-cream no-print">
        <div className="mx-auto max-w-6xl px-6 pt-4">
          <a
            href="/"
            className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground transition-colors hover:text-primary"
          >
            ← All calculators
          </a>
        </div>
        <div className="mx-auto max-w-6xl px-6 pt-3 pb-6">
          <p className="font-mono text-[10px] uppercase tracking-widest text-primary">
            {meta.name} {meta.modelLabel}
          </p>
          <p className="mt-1 font-mono text-xs text-muted-foreground">
            {meta.cite}
          </p>
          <h1 className="mt-3 font-serif text-3xl text-ink">Calculator</h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink/80">
            Enter both parents' monthly gross incomes, the number of children,
            and the parenting arrangement. The calculator combines income, reads
            the basic obligation off the {meta.code} schedule, prorates by
            income share, and applies add-ons, the parenting adjustment, and any
            deviation you specify. Free, no signup.
          </p>
          {meta.effectiveDate && (
            <p className="mt-3 text-xs text-muted-foreground">
              Schedule effective {meta.effectiveDate}.{" "}
              <a
                href={`/${meta.code.toLowerCase()}/how-it-works`}
                className="underline decoration-rule underline-offset-2 hover:text-primary"
              >
                How it works
              </a>
              {" · "}
              <a
                href={`/${meta.code.toLowerCase()}/about`}
                className="underline decoration-rule underline-offset-2 hover:text-primary"
              >
                About this calculator
              </a>
            </p>
          )}
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl gap-8 px-6 py-8 lg:grid-cols-[1fr_320px]">
        <div className="min-w-0">
          <div className="mb-6 flex gap-2 border-b border-rule no-print">
            <TabBtn active={tab === "inputs"} onClick={() => setTab("inputs")}>
              Inputs
            </TabBtn>
            <TabBtn
              active={tab === "worksheet"}
              onClick={() => setTab("worksheet")}
            >
              Worksheet
            </TabBtn>
          </div>

          {tab === "inputs" ? (
            <div className="space-y-8">
              {netMode ? (
                <Section title="Income (net = gross − deductions)">
                  <p className="mb-4 text-xs text-muted-foreground">
                    Florida runs the schedule on combined <strong>net</strong>{" "}
                    income. Enter each parent's gross, then the actual monthly
                    deductions from their financial affidavit (Form 12.902(e)) —
                    including their actual federal income tax and FICA. The
                    calculator sums them; it does not estimate tax.
                  </p>
                  <div className="grid gap-6 sm:grid-cols-2">
                    <NetParentIncome
                      label={A_LABEL}
                      gross={f.grossA}
                      onGross={(v) => set({ grossA: v })}
                      deductionIds={netDeductionIds}
                      ded={f.dedA}
                      onDed={(id, v) =>
                        set({ dedA: { ...f.dedA, [id]: v } })
                      }
                    />
                    <NetParentIncome
                      label={B_LABEL}
                      gross={f.grossB}
                      onGross={(v) => set({ grossB: v })}
                      deductionIds={netDeductionIds}
                      ded={f.dedB}
                      onDed={(id, v) =>
                        set({ dedB: { ...f.dedB, [id]: v } })
                      }
                    />
                  </div>
                </Section>
              ) : (
                <Section title="Income">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <MoneyField
                      label={`${A_LABEL} — monthly gross`}
                      value={f.grossA}
                      onChange={(v) => set({ grossA: v })}
                    />
                    <MoneyField
                      label={`${B_LABEL} — monthly gross`}
                      value={f.grossB}
                      onChange={(v) => set({ grossB: v })}
                    />
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">
                    Enter each parent's adjusted gross monthly income. Imputed or
                    self-employment income should already be resolved to a
                    monthly figure.
                  </p>
                </Section>
              )}

              <Section title="Children & parenting">
                <label className="block text-sm">
                  <span className="font-medium text-ink">Number of children</span>
                  <select
                    className="mt-1 block w-full rounded border border-rule bg-background px-3 py-2 text-sm"
                    value={f.numChildren}
                    onChange={(e) =>
                      set({ numChildren: Number(e.target.value) })
                    }
                  >
                    {Array.from({ length: maxChildren }, (_, i) => i + 1).map(
                      (n) => (
                        <option key={n} value={n}>
                          {n}
                        </option>
                      ),
                    )}
                  </select>
                </label>

                <fieldset className="mt-4">
                  <legend className="text-sm font-medium text-ink">
                    Parenting arrangement
                  </legend>
                  <div className="mt-2 space-y-2 text-sm">
                    <Radio
                      name="pt"
                      checked={f.parentingType === "standard"}
                      onChange={() => set({ parentingType: "standard" })}
                      label="Standard — one parent is the residential/custodial parent"
                    />
                    <Radio
                      name="pt"
                      checked={f.parentingType === "equal"}
                      onChange={() => set({ parentingType: "equal" })}
                      label="Approximately equal / shared (50-50)"
                      off={isOff("equal")}
                    />
                    <Radio
                      name="pt"
                      checked={f.parentingType === "custom"}
                      onChange={() => set({ parentingType: "custom" })}
                      label="Custom — specify overnights with each parent"
                      off={isOff("custom")}
                    />
                  </div>
                  {meta.parentingNote && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      {meta.parentingNote}
                    </p>
                  )}
                </fieldset>

                {(f.parentingType === "standard" || crossCredit) && (
                  <label className="mt-4 block text-sm">
                    <span className="font-medium text-ink">
                      {crossCredit
                        ? "Noncustodial parent (obligor)"
                        : "Paying (non-residential) parent"}
                    </span>
                    <select
                      className="mt-1 block w-full rounded border border-rule bg-background px-3 py-2 text-sm"
                      value={f.payor}
                      onChange={(e) =>
                        set({ payor: e.target.value as FormState["payor"] })
                      }
                    >
                      <option value="parent_a">{A_LABEL}</option>
                      <option value="parent_b">{B_LABEL}</option>
                    </select>
                  </label>
                )}

                {f.parentingType === "custom" && (
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <NumberField
                      label={`${A_LABEL} — overnights/yr`}
                      value={f.daysA}
                      onChange={(v) => set({ daysA: v })}
                    />
                    <NumberField
                      label={`${B_LABEL} — overnights/yr`}
                      value={f.daysB}
                      onChange={(v) => set({ daysB: v })}
                    />
                  </div>
                )}
              </Section>

              <Section title="Add-ons (pro-rated by income share)">
                <AddOnRow
                  label="Health insurance (children's portion)"
                  amount={f.health}
                  onAmount={(v) => set({ health: v })}
                  paidBy={f.healthPaidBy}
                  onPaidBy={(v) => set({ healthPaidBy: v })}
                />
                <AddOnRow
                  label="Work-related childcare"
                  amount={f.childcare}
                  onAmount={(v) => set({ childcare: v })}
                  paidBy={f.childcarePaidBy}
                  onPaidBy={(v) => set({ childcarePaidBy: v })}
                />
                <AddOnRow
                  label="Extraordinary uninsured medical"
                  amount={f.medical}
                  onAmount={(v) => set({ medical: v })}
                  paidBy={f.medicalPaidBy}
                  onPaidBy={(v) => set({ medicalPaidBy: v })}
                />
              </Section>

              <Section title="Deviation (optional)">
                <p className="mb-2 text-xs text-muted-foreground">
                  A court-ordered adjustment to the presumptive amount, supported
                  by written findings. Enter a monthly dollar amount.
                </p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <MoneyField
                    label="Deviation amount / mo"
                    value={f.deviation}
                    onChange={(v) => set({ deviation: v })}
                  />
                  <label className="block text-sm">
                    <span className="font-medium text-ink">Direction</span>
                    <select
                      className="mt-1 block w-full rounded border border-rule bg-background px-3 py-2 text-sm"
                      value={f.deviationDir}
                      onChange={(e) =>
                        set({
                          deviationDir: e.target
                            .value as FormState["deviationDir"],
                        })
                      }
                    >
                      <option value="increase">Increase the order</option>
                      <option value="decrease">Decrease the order</option>
                    </select>
                  </label>
                </div>
              </Section>
            </div>
          ) : (
            <Worksheet out={out} hasIncome={hasIncome} paused={paused} aLabel={A_LABEL} bLabel={B_LABEL} />
          )}
        </div>

        <aside className="lg:sticky lg:top-4 lg:self-start no-print">
          <div className="rounded-lg border border-rule bg-cream p-6">
            <p className="font-mono text-[10px] uppercase tracking-widest text-primary">
              {meta.name} support order
            </p>
            {paused ? (
              <p role="status" className="mt-3 text-sm text-ink">
                {paused}
              </p>
            ) : !hasIncome ? (
              <p className="mt-3 text-sm text-muted-foreground">
                Enter both parents' incomes to see the calculated order.
              </p>
            ) : out.errors.length > 0 ? (
              <p className="mt-3 text-sm text-destructive">{out.errors[0]}</p>
            ) : (
              <>
                <p className="mt-2 font-serif text-4xl text-ink">
                  {money(out.allInMonthly)}
                  <span className="text-base text-muted-foreground">/mo</span>
                </p>
                <p className="mt-1 text-sm font-medium text-primary">
                  {directionLabel(out.allInDirection)}
                </p>
                <dl className="mt-4 space-y-1.5 border-t border-rule pt-4 text-sm">
                  <Row k="Combined income" v={money(out.combinedAGI)} />
                  <Row
                    k="Income shares"
                    v={`${pct(out.piA)} / ${pct(out.piB)}`}
                  />
                  <Row
                    k="Basic obligation (BCSO)"
                    v={
                      money(out.bcso) +
                      (out.bcsoSource === "above_cap" ? " (above cap)" : "")
                    }
                  />
                  <Row
                    k="Presumptive"
                    v={money(out.netPresumptiveSupport)}
                  />
                  {out.addOnsTotalFromA !== 0 && (
                    <Row
                      k="Add-ons (net)"
                      v={money(Math.abs(out.addOnsTotalFromA))}
                    />
                  )}
                  {out.deviationsTotalFromA !== 0 && (
                    <Row
                      k="Deviation"
                      v={money(out.deviationsTotalFromA)}
                    />
                  )}
                </dl>
                {(out.ssrApplied || out.minimumOrderApplied) && (
                  <p className="mt-3 text-xs text-muted-foreground">
                    {out.ssrApplied && "Self-support reserve applied. "}
                    {out.minimumOrderApplied && "Minimum order applied."}
                  </p>
                )}
                <button
                  onClick={() => setTab("worksheet")}
                  className="mt-4 text-sm font-medium text-primary underline decoration-rule underline-offset-2 hover:decoration-primary"
                >
                  View worksheet →
                </button>
              </>
            )}
          </div>
          {!paused && out.warnings.length > 0 && (
            <div className="mt-4 rounded-lg border border-rule bg-background p-4 text-xs text-muted-foreground">
              <p className="font-medium text-ink">Notes</p>
              <ul className="mt-2 list-disc space-y-1 pl-4">
                {out.warnings.map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

function Worksheet({
  out,
  hasIncome,
  paused,
  aLabel,
  bLabel,
}: {
  out: ReturnType<typeof incomeShares>;
  hasIncome: boolean;
  paused: string | null;
  aLabel: string;
  bLabel: string;
}) {
  if (paused) {
    return <p className="text-sm text-ink">{paused}</p>;
  }
  if (!hasIncome) {
    return (
      <p className="text-sm text-muted-foreground">
        Enter incomes on the Inputs tab to generate the worksheet.
      </p>
    );
  }
  const rows: Array<[string, string]> = [
    [`${aLabel} adjusted gross`, money(out.parentAAGI)],
    [`${bLabel} adjusted gross`, money(out.parentBAGI)],
    ["Combined adjusted gross", money(out.combinedAGI)],
    [`${aLabel} income share`, pct(out.piA)],
    [`${bLabel} income share`, pct(out.piB)],
    [
      "Basic child support obligation (BCSO)",
      money(out.bcso) +
        (out.bcsoSource === "above_cap" ? " — above-chart floor" : ""),
    ],
    ["Presumptive support", money(out.netPresumptiveSupport)],
    ["Add-ons (net from payor)", money(out.addOnsTotalFromA)],
    ["Deviation (net from payor)", money(out.deviationsTotalFromA)],
    ["Final order", money(out.allInMonthly) + "/mo"],
  ];
  return (
    <div className="rounded-lg border border-rule">
      <table className="w-full text-sm">
        <tbody>
          {rows.map(([k, v], i) => (
            <tr
              key={k}
              className={
                (i === rows.length - 1 ? "font-medium text-ink " : "") +
                "border-b border-rule last:border-0"
              }
            >
              <td className="px-4 py-2.5 text-ink/80">{k}</td>
              <td className="px-4 py-2.5 text-right font-mono">{v}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <h2 className="font-mono text-xs uppercase tracking-widest text-primary">
        {title}
      </h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

function MoneyField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className="block text-sm">
      <span className="font-medium text-ink">{label}</span>
      <div className="mt-1 flex items-center rounded border border-rule bg-background">
        <span className="pl-3 text-muted-foreground">$</span>
        <input
          inputMode="decimal"
          className="w-full bg-transparent px-2 py-2 text-sm outline-none"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="0"
        />
      </div>
    </label>
  );
}

function NetParentIncome({
  label,
  gross,
  onGross,
  deductionIds,
  ded,
  onDed,
}: {
  label: string;
  gross: string;
  onGross: (v: string) => void;
  deductionIds: string[];
  ded: Record<string, string>;
  onDed: (id: string, v: string) => void;
}) {
  const net = Math.max(
    0,
    num(gross) - deductionIds.reduce((s, id) => s + num(ded[id] ?? ""), 0),
  );
  return (
    <div className="rounded border border-rule p-4">
      <p className="text-sm font-medium text-ink">{label}</p>
      <div className="mt-2">
        <MoneyField
          label="Gross monthly income"
          value={gross}
          onChange={onGross}
        />
      </div>
      <div className="mt-3 space-y-2">
        {deductionIds.map((id) => (
          <MoneyField
            key={id}
            label={dedLabel(id)}
            value={ded[id] ?? ""}
            onChange={(v) => onDed(id, v)}
          />
        ))}
      </div>
      <p className="mt-3 flex items-baseline justify-between border-t border-rule pt-2 text-sm">
        <span className="font-medium text-ink">Net monthly income</span>
        <span className="font-mono text-ink">{money(net)}</span>
      </p>
    </div>
  );
}

function NumberField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className="block text-sm">
      <span className="font-medium text-ink">{label}</span>
      <input
        inputMode="numeric"
        className="mt-1 block w-full rounded border border-rule bg-background px-3 py-2 text-sm"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="0"
      />
    </label>
  );
}

function AddOnRow({
  label,
  amount,
  onAmount,
  paidBy,
  onPaidBy,
}: {
  label: string;
  amount: string;
  onAmount: (v: string) => void;
  paidBy: PaidBy;
  onPaidBy: (v: PaidBy) => void;
}) {
  return (
    <div className="mb-3 grid gap-3 sm:grid-cols-[1fr_auto]">
      <MoneyField label={label} value={amount} onChange={onAmount} />
      <label className="block text-sm">
        <span className="font-medium text-ink">Paid by</span>
        <select
          className="mt-1 block w-full rounded border border-rule bg-background px-3 py-2 text-sm"
          value={paidBy}
          onChange={(e) => onPaidBy(e.target.value as PaidBy)}
        >
          <option value="parent_a">{A_LABEL}</option>
          <option value="parent_b">{B_LABEL}</option>
          <option value="split_pro_rata">Split pro-rata</option>
        </select>
      </label>
    </div>
  );
}

function Radio({
  name,
  checked,
  onChange,
  label,
  off = false,
}: {
  name: string;
  checked: boolean;
  onChange: () => void;
  label: string;
  /** Switched off while its math is corrected. */
  off?: boolean;
}) {
  return (
    <label className={"flex items-start gap-2" + (off ? " opacity-60" : "")}>
      <input
        type="radio"
        name={name}
        checked={checked}
        onChange={onChange}
        disabled={off}
        className="mt-1"
      />
      <span className="text-ink/90">
        {label}
        {off && <strong className="font-medium"> (being corrected)</strong>}
      </span>
    </label>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className="text-muted-foreground">{k}</dt>
      <dd className="font-mono text-ink">{v}</dd>
    </div>
  );
}

function TabBtn({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={
        "border-b-2 px-4 py-2 text-sm font-medium transition-colors " +
        (active
          ? "border-primary text-primary"
          : "border-transparent text-muted-foreground hover:text-ink")
      }
    >
      {children}
    </button>
  );
}
