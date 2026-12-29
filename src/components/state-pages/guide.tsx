import type { ReactNode } from "react";

/**
 * The three reading pages behind a state calculator, driven by data: how it
 * works, determining income, and about. New states supply a StateGuide; the
 * first seven states have hand-written pages.
 */
export interface GuideSection {
  title: string;
  cite: string;
  body: string;
}

export interface StateGuide {
  code: string;
  name: string;
  /** Kicker citation, e.g. "Va. Code § 20-108.2". */
  cite: string;
  intro: string;
  steps: GuideSection[];
  income: GuideSection[];
  /** What the numbers come from and how they were checked. */
  sources: string[];
  /** What the calculator leaves out. */
  limits: string[];
  scheduleEffectiveDate: string;
}

const link = "text-primary underline decoration-rule underline-offset-2 hover:decoration-primary";
const base = (g: StateGuide) => `/${g.code.toLowerCase()}`;

/** Route head for one of the pages. */
export function guideHead(g: StateGuide, page: "how-it-works" | "how-it-works/income" | "about") {
  const url = `https://childsupport.tcblaw.org${base(g)}/${page}`;
  const title =
    page === "about"
      ? `About the ${g.name} Child Support Calculator`
      : page === "how-it-works"
        ? `How ${g.name} child support is calculated`
        : `Determining income for ${g.name} child support`;
  const description =
    page === "about"
      ? `Sources, checks and limits of the ${g.name} child support calculator (${g.cite}).`
      : page === "how-it-works"
        ? `Each step of the ${g.name} guideline, with the rule that authorizes it (${g.cite}).`
        : `What counts as income under the ${g.name} guideline, and what is subtracted (${g.cite}).`;
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: url },
    ],
    links: [{ rel: "canonical", href: url }],
  };
}

function Page({ g, title, children }: { g: StateGuide; title: string; children: ReactNode }) {
  return (
    <div className="mx-auto max-w-3xl px-6 py-12 leading-relaxed text-ink">
      <p className="font-mono text-xs uppercase tracking-widest text-primary">
        {g.name} · {g.cite}
      </p>
      <h1 className="mt-2 font-serif text-4xl">{title}</h1>
      {children}
      <p className="mt-10 border-t border-rule pt-6 text-sm">
        <a href={base(g)} className={link}>
          Open the {g.name} calculator →
        </a>
      </p>
    </div>
  );
}

function Section({ s, n }: { s: GuideSection; n?: number }) {
  return (
    <section className="mt-8 border-t border-rule pt-6">
      {n != null && (
        <p className="font-mono text-xs uppercase tracking-widest text-primary">Step {n}</p>
      )}
      <h2 className="mt-1 font-serif text-2xl text-ink">{s.title}</h2>
      <p className="mt-1 font-mono text-xs text-muted-foreground">{s.cite}</p>
      <p className="mt-3 text-[15px] leading-relaxed text-ink/90">{s.body}</p>
    </section>
  );
}

export function GuideHowItWorks({ g }: { g: StateGuide }) {
  return (
    <Page g={g} title="How it works">
      <p className="mt-3 text-[15px] leading-relaxed text-ink/90">{g.intro}</p>
      {g.steps.map((s, i) => (
        <Section key={s.title} s={s} n={i + 1} />
      ))}
      <p className="mt-8 text-sm">
        <a href={`${base(g)}/how-it-works/income`} className={link}>
          What counts as income →
        </a>
      </p>
    </Page>
  );
}

export function GuideIncome({ g }: { g: StateGuide }) {
  return (
    <Page g={g} title="Determining income">
      {g.income.map((s) => (
        <Section key={s.title} s={s} />
      ))}
      <p className="mt-8 text-sm">
        <a href={`${base(g)}/how-it-works`} className={link}>
          ← Back to How it works
        </a>
      </p>
    </Page>
  );
}

export function GuideAbout({ g }: { g: StateGuide }) {
  return (
    <Page g={g} title="About this calculator">
      <h2 className="mt-8 font-serif text-2xl">Source and checks</h2>
      <ul className="mt-3 list-disc space-y-1 pl-6">
        <li>
          Schedule effective date: <strong>{g.scheduleEffectiveDate}</strong>
        </li>
        {g.sources.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>
      <h2 className="mt-8 font-serif text-2xl">What this does not do</h2>
      <ul className="mt-3 list-disc space-y-1 pl-6">
        {g.limits.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>
      <h2 className="mt-8 font-serif text-2xl">Disclaimer</h2>
      <p className="mt-3 text-sm text-muted-foreground">
        This tool produces an estimate based on the inputs you provide. It is not legal advice and
        does not create an attorney-client relationship. Outcomes depend on facts, evidence, and
        judicial discretion this tool does not weigh. Consult a licensed {g.name} attorney before
        relying on any number produced here.
      </p>
      <h2 className="mt-8 font-serif text-2xl">Maintained by</h2>
      <p className="mt-3">TCB Law, PLLC.</p>
    </Page>
  );
}
