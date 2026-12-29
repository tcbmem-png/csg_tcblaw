/** Washington: inputs, the answer, and the cited worksheet under it. */
import { useMemo, useState } from "react";
import { buildWaWorksheetModel } from "@/lib/calc/states/wa/worksheet-model";
import type { Pair } from "@/lib/calc/states/wa/worksheet";
import { WaCitedWorksheet } from "./wa-cited-worksheet";

const FIELDS = [
  { key: "gross", label: "Gross monthly income" },
  {
    key: "deductions",
    label: "Monthly deductions",
    hint: "Actual income tax, FICA, paid leave and WA Cares, L&I, required dues and pension, up to $5,000 a year of voluntary retirement, maintenance paid, business expenses (RCW 26.19.071(5)).",
  },
  { key: "health", label: "Health care paid for the children" },
  { key: "care", label: "Day care and special expenses paid" },
  { key: "others", label: "Other biological or legal children (number)" },
] as const;
type Key = (typeof FIELDS)[number]["key"];

const num = (s: string) => {
  const n = Number(s.replace(/[^0-9.]/g, ""));
  return Number.isFinite(n) ? n : 0;
};
const box =
  "mt-1 block w-full rounded border border-rule bg-background px-3 py-2 text-sm text-ink outline-none focus:border-primary";

export function WaWorksheetSurface() {
  const [v, setV] = useState<Record<Key, [string, string]>>({
    gross: ["", ""],
    deductions: ["", ""],
    health: ["", ""],
    care: ["", ""],
    others: ["", ""],
  });
  const [numChildren, setNumChildren] = useState(1);
  const [payor, setPayor] = useState<0 | 1>(0);

  const model = useMemo(() => {
    const pair = (k: Key): Pair => [num(v[k][0]), num(v[k][1])];
    const [g, d] = [pair("gross"), pair("deductions")];
    return buildWaWorksheetModel({
      net: [g[0] - d[0], g[1] - d[1]],
      numChildren,
      payor,
      healthCare: pair("health"),
      dayCareAndSpecial: pair("care"),
      otherChildren: pair("others"),
    });
  }, [v, numChildren, payor]);

  return (
    <div className="text-ink">
      <div className="border-b border-rule bg-cream">
        <div className="mx-auto max-w-6xl px-6 py-6">
          <a
            href="/"
            className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground hover:text-primary"
          >
            ← All calculators
          </a>
          <p className="mt-3 font-mono text-[10px] uppercase tracking-widest text-primary">
            Washington · Ch. 26.19 RCW
          </p>
          <h1 className="mt-2 font-serif text-3xl">The Washington worksheet, with its reasons</h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink/80">
            Washington's own calculator is good. This one shows the math and the law behind each
            line.{" "}
            <a
              href="/wa/about"
              className="underline decoration-rule underline-offset-2 hover:text-primary"
            >
              About this worksheet
            </a>
          </p>
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl gap-8 px-6 pt-8 lg:grid-cols-[1fr_320px]">
        <div className="min-w-0 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-medium">
              Number of children
              <select
                value={numChildren}
                onChange={(e) => setNumChildren(Number(e.target.value))}
                className={box}
              >
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            </label>
            <label className="text-sm font-medium">
              Who makes the transfer payment
              <select
                value={payor}
                onChange={(e) => setPayor(e.target.value === "1" ? 1 : 0)}
                className={box}
              >
                <option value={0}>Parent 1</option>
                <option value={1}>Parent 2</option>
              </select>
            </label>
          </div>
          {FIELDS.map((f) => (
            <fieldset key={f.key}>
              <legend className="text-sm font-medium">{f.label}</legend>
              <div className="grid grid-cols-2 gap-4">
                {([0, 1] as const).map((i) => (
                  <input
                    key={i}
                    inputMode="decimal"
                    aria-label={`Parent ${i + 1}: ${f.label}`}
                    placeholder={`Parent ${i + 1}`}
                    value={v[f.key][i]}
                    onChange={(e) =>
                      setV((p) => ({
                        ...p,
                        [f.key]:
                          i === 0 ? [e.target.value, p[f.key][1]] : [p[f.key][0], e.target.value],
                      }))
                    }
                    className={box}
                  />
                ))}
              </div>
              {"hint" in f && <p className="mt-1 text-xs text-muted-foreground">{f.hint}</p>}
            </fieldset>
          ))}
        </div>
        <aside className="lg:sticky lg:top-4 lg:self-start">
          <div className="rounded-lg border border-rule bg-cream p-6" role="status">
            <p className="font-mono text-[10px] uppercase tracking-widest text-primary">
              Transfer payment, line 17
            </p>
            {model ? (
              <>
                <p className="mt-2 font-serif text-4xl">
                  ${model.transfer.toLocaleString("en-US")}
                  <span className="text-base text-muted-foreground">/mo</span>
                </p>
                <p className="mt-1 text-sm font-medium text-primary">{model.summary}</p>
              </>
            ) : (
              <p className="mt-3 text-sm text-muted-foreground">
                Enter both parents' incomes to see the worksheet.
              </p>
            )}
            <p className="mt-4 border-t border-rule pt-4 text-xs text-muted-foreground">
              Washington has no parenting-time formula. A court may lower the payment for
              significant time with the paying parent, on written findings (RCW 26.19.075(1)(d)).
            </p>
          </div>
        </aside>
      </div>
      {model && <WaCitedWorksheet model={model} />}
    </div>
  );
}
