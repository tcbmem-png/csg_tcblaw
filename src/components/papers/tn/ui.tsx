import { useId, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";

export const field =
  "w-full min-h-11 rounded-md border border-input bg-background px-3 py-2 text-base text-ink outline-none focus:ring-2 focus:ring-ring";

export function Field({
  label,
  children,
  wide,
}: {
  label: string;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <label className={`block ${wide ? "sm:col-span-2" : ""}`}>
      <span className="mb-1 block text-sm text-ink">{label}</span>
      {children}
    </label>
  );
}

export function Text(p: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  wide?: boolean;
  type?: string;
  hint?: string;
}) {
  return (
    <Field label={p.label} wide={p.wide}>
      <input
        type={p.type ?? "text"}
        className={field}
        value={p.value}
        placeholder={p.hint}
        autoComplete="off"
        onChange={(e) => p.onChange(e.target.value)}
      />
    </Field>
  );
}

export function Money({
  label,
  value,
  onChange,
  unit,
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
  unit?: string;
}) {
  return (
    <Field label={label}>
      <span className="flex items-center gap-2">
        <span className="text-muted-foreground">$</span>
        <input
          type="number"
          inputMode="decimal"
          min={0}
          step="any"
          className={field}
          value={value || ""}
          placeholder="0"
          onChange={(e) => onChange(Math.max(0, Number(e.target.value) || 0))}
        />
        {unit && <span className="whitespace-nowrap text-sm text-muted-foreground">{unit}</span>}
      </span>
    </Field>
  );
}

export function Count({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
}) {
  return (
    <Field label={label}>
      <input
        type="number"
        inputMode="numeric"
        min={0}
        max={20}
        step={1}
        className={field}
        value={value || ""}
        placeholder="0"
        onChange={(e) =>
          onChange(Math.min(20, Math.max(0, Math.floor(Number(e.target.value) || 0))))
        }
      />
    </Field>
  );
}

/** Two to four choices, one of them on. */
export function Pick<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T | null;
  options: { v: T; t: string }[];
  onChange: (v: T) => void;
}) {
  const name = useId();
  return (
    <fieldset>
      <legend className="mb-1 text-sm text-ink">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label
            key={o.v}
            className={`flex min-h-11 cursor-pointer items-center rounded-md border px-4 text-sm focus-within:ring-2 focus-within:ring-ring ${value === o.v ? "border-primary bg-primary text-primary-foreground" : "border-input bg-background text-ink hover:border-primary"}`}
          >
            <input
              type="radio"
              className="sr-only"
              name={name}
              checked={value === o.v}
              onChange={() => onChange(o.v)}
            />
            {o.t}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function Drawer({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="group border-t border-rule">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 py-2 text-sm text-ink [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown
          aria-hidden
          className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
        />
      </summary>
      <div className="space-y-2 pb-4 text-sm leading-relaxed text-muted-foreground [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-2">
        {children}
      </div>
    </details>
  );
}
