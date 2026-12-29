import type { Variance } from "@/lib/papers/tn/variance";

const usd = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;

/** The order now, the 15 percent on each side of it, and the new amount. */
export function VarianceBar({ v, now }: { v: Variance; now: number }) {
  const proposed = v.payerFlips ? -v.proposed : v.proposed;
  const lo = Math.min(0, proposed);
  const hi = Math.max(v.current + v.required, proposed, 1) * 1.12;
  const x = (n: number) => `${((n - lo) / (hi - lo)) * 100}%`;
  const edge = (n: number) => {
    const at = (n - lo) / (hi - lo);
    return at > 0.85 ? "-translate-x-full" : at < 0.12 ? "" : "-translate-x-1/2";
  };
  return (
    <figure
      className="select-none"
      role="img"
      aria-label={`Order now ${usd(now)} a month. New worksheet ${usd(v.proposed)}${v.payerFlips ? ", paid by the other parent" : ""}. Difference ${usd(v.actual)}. Fifteen percent is ${usd(v.required)}.`}
    >
      <div className="relative h-32">
        <div className="absolute top-[58px] h-3 w-full rounded-full bg-secondary" />
        <div
          className="absolute top-[50px] h-7 rounded bg-rule/60"
          style={{
            left: x(Math.max(lo, v.current - v.required)),
            width: `calc(${x(v.current + v.required)} - ${x(Math.max(lo, v.current - v.required))})`,
          }}
        />
        <div className="absolute top-[44px] h-10 w-0.5 bg-ink" style={{ left: x(v.current) }} />
        <div
          className={`absolute top-[90px] whitespace-nowrap text-sm text-ink ${edge(v.current)}`}
          style={{ left: x(v.current) }}
        >
          Now <strong>{usd(v.current)}</strong>
        </div>
        <div
          className={`absolute top-[52px] size-6 -translate-x-1/2 rounded-full border-4 border-background ${v.met ? "bg-primary" : "bg-muted-foreground"}`}
          style={{ left: x(proposed) }}
        />
        <div
          className={`absolute top-3 whitespace-nowrap text-sm ${edge(proposed)} ${v.met ? "text-primary" : "text-muted-foreground"}`}
          style={{ left: x(proposed) }}
        >
          New <strong className="text-lg">{usd(v.proposed)}</strong>
        </div>
      </div>
      <figcaption className="flex items-center gap-2 text-xs text-muted-foreground">
        <span className="inline-block h-3 w-6 rounded bg-rule/60" /> Within 15%
      </figcaption>
    </figure>
  );
}
