import type { CountyExtra, Papers } from "@/lib/papers/tn/packet";
import { ask, countyForm } from "@/lib/papers/tn/county-petition";
import { Pick, Text } from "./ui";

const YES_NO = [
  { v: "yes" as const, t: "Yes" },
  { v: "no" as const, t: "No" },
];

/** The blanks on the clerk's own petition that the state's forms do not have. */
export function CountyQuestions({ p, set }: { p: Papers; set: (x: CountyExtra) => void }) {
  const form = countyForm(p);
  if (!form || form === "shelby-chancery" || form === "shelby-juvenile") return null;
  const x = p.countyExtra;
  const u = (patch: Partial<CountyExtra>) => set({ ...x, ...patch });
  const iPay = p.me === p.payer;
  // Rutherford asks about the parent who pays. Shelby asks about the other parent.
  const aboutMe = form === "rutherford-pays";
  const more = form !== "davidson";
  const text = (k: keyof CountyExtra, label: string) => (
    <Text label={label} value={x[k] as string} onChange={(v) => u({ [k]: v })} />
  );
  return (
    <section className="space-y-6 border-t border-rule pt-6">
      <div>
        <h2 className="font-serif text-2xl text-ink">{p.county}'s petition also asks</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Leave a line blank to write it by hand.
        </p>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        {text("myCounty", "Tennessee county you live in")}
        {text("relationship", "You are the children's (mother, father)")}
        {text("myEmployer", "Your employer")}
        {text("myEmployerAddress", "Your employer's address")}
        {text("theirCounty", "Tennessee county the other parent lives in")}
        {text("theirAddress", "The other parent's address")}
        {text("theirEmployer", "The other parent's employer")}
        {text("theirEmployerAddress", "Their employer's address")}
      </div>
      {form === "davidson" && iPay && ask(p) === "decrease" && (
        <label className="flex min-h-11 items-start gap-3 text-sm text-ink">
          <input
            type="checkbox"
            className="mt-0.5 size-5 shrink-0 accent-primary"
            checked={x.unableToPay}
            onChange={(e) => u({ unableToPay: e.target.checked })}
          />
          A change makes me unable to pay the support in the order. The petition says this under
          oath. Left unticked, the request goes on its "Other" line.
        </label>
      )}
      {more && (
        <>
          <Pick
            label={`${aboutMe ? "Do you" : "Does the other parent"} have other children under 18?`}
            value={x.others}
            options={YES_NO}
            onChange={(others) => u({ others })}
          />
          {x.others === "yes" &&
            x.otherChildren.map((c, i) => {
              const one = (patch: Partial<typeof c>) =>
                u({
                  otherChildren: x.otherChildren.map((k, j) => (j === i ? { ...k, ...patch } : k)),
                });
              return (
                <div key={i} className="grid gap-4 border-l-2 border-rule pl-4 sm:grid-cols-2">
                  <Text label="Name" value={c.name} onChange={(name) => one({ name })} />
                  <Text
                    label="Birth date"
                    type="date"
                    value={c.dob}
                    onChange={(dob) => one({ dob })}
                  />
                </div>
              );
            })}
          <Pick
            label={`${aboutMe ? "Are you" : "Is the other parent"} under a support order for other children?`}
            value={x.otherOrder}
            options={YES_NO}
            onChange={(otherOrder) => u({ otherOrder })}
          />
          {!aboutMe && (
            <Pick
              label="Was the other parent married before?"
              value={x.marriedBefore}
              options={YES_NO}
              onChange={(marriedBefore) => u({ marriedBefore })}
            />
          )}
          <Pick
            label={`${aboutMe ? "Have you" : "Has the other parent"} married since?`}
            value={x.marriedSince}
            options={YES_NO}
            onChange={(marriedSince) => u({ marriedSince })}
          />
        </>
      )}
    </section>
  );
}
