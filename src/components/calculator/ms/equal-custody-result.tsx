import type { MSInputs, MSOutputs } from "@/lib/calc/ms/types";
import {
  MS_EQUAL_CUSTODY_CITE,
  defaultMSOtherParent,
  msEqualCustody,
  otherParentMonthlyAGI,
} from "@/lib/calc/ms/equal-custody";

const money = (n: number) =>
  "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Equal-custody number and its steps. Shown in the sidebar and as the worksheet. */
export function MSEqualCustodyResultCard({
  inputs,
  outputs,
}: {
  inputs: MSInputs;
  outputs: MSOutputs;
}) {
  const other = inputs.otherParent ?? defaultMSOtherParent();
  const first = inputs.obligorLabel || "First parent";
  const second = inputs.obligeeLabel || "Second parent";
  const box = "rounded-lg border border-rule bg-card p-5 text-sm text-ink shadow-sm";

  if (outputs.suspensionApplies) {
    return (
      <div role="status" className={box}>
        {outputs.suspensionReason} No equal-custody number is shown.
      </div>
    );
  }
  if (outputs.actualAnnualGross <= 0 || other.annualGross <= 0) {
    return (
      <div role="status" className={box}>
        Enter both parents&apos; gross annual income to see the equal-custody number.
      </div>
    );
  }

  const r = msEqualCustody(
    outputs.monthlyAGI,
    otherParentMonthlyAGI(other),
    inputs.numChildren,
  );
  const pct = `${Math.round(r.percentage * 100)}%`;
  const rows: Array<[string, string]> = [
    [`${first}: monthly adjusted gross income`, money(r.firstMonthlyAGI)],
    [`${second}: monthly adjusted gross income`, money(r.secondMonthlyAGI)],
    [`${first}: guideline award (${pct})`, money(r.firstAward)],
    [`${second}: guideline award (${pct})`, money(r.secondAward)],
    ["Difference", money(r.difference)],
  ];
  return (
    <div className={box}>
      <p className="font-mono text-[10px] uppercase tracking-widest text-primary">
        Equal joint custody
      </p>
      <p className="mt-2 font-serif text-4xl">
        ${Math.round(r.difference).toLocaleString("en-US")}
        <span className="text-base text-muted-foreground">/mo</span>
      </p>
      <p className="mt-1 font-medium text-primary">
        {r.payor === "none"
          ? "No support owed"
          : r.payor === "first"
            ? `${first} pays ${second}`
            : `${second} pays ${first}`}
      </p>
      <dl className="mt-4 space-y-2 border-t border-rule pt-4">
        {rows.map(([k, v]) => (
          <div key={k} className="flex items-baseline justify-between gap-3">
            <dt className="text-muted-foreground">{k}</dt>
            <dd className="font-mono">{v}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 text-xs text-muted-foreground">
        {MS_EQUAL_CUSTODY_CITE}. The court can deviate if that is in the
        child&apos;s best interest. Health insurance and the deviation factors
        on this form are not included in this number.
        {r.needsFinding &&
          " One parent's adjusted gross income is above $100,000 or below $10,000 a year, so § 43-19-101(4) calls for a written finding on whether the guidelines are reasonable."}
      </p>
    </div>
  );
}
