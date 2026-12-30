import { createFileRoute } from "@tanstack/react-router";
import { ShieldCheck } from "lucide-react";
import { LIVE_STATES } from "@/lib/states";
import { StateTileMap } from "@/components/home/state-tile-map";
import { StateList } from "@/components/home/state-list";

const GITHUB_URL = "https://github.com/tcbmem-png/csg_tcblaw";
const GITHUB_ISSUES_URL = "https://github.com/tcbmem-png/csg_tcblaw/issues";
const FIRM_URL = "https://tcblaw.org";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Child Support Guideline Calculators — TCB Law" },
      {
        name: "description",
        content: `Open-source child support calculators. ${LIVE_STATES.length === 50 ? "All 50" : LIVE_STATES.length} states. Every line of math cites the rule.`,
      },
      { property: "og:title", content: "Child Support Guideline Calculators — TCB Law" },
      {
        property: "og:description",
        content: `Open-source, MIT licensed. ${LIVE_STATES.length === 50 ? "All 50" : LIVE_STATES.length} states. Every line of math cites the rule.`,
      },
      { property: "og:url", content: "https://childsupport.tcblaw.org/" },
    ],
    links: [{ rel: "canonical", href: "https://childsupport.tcblaw.org/" }],
  }),
  component: Index,
});

function Index() {
  return (
    <div>
      <section className="border-b border-rule bg-cream">
        <div className="mx-auto grid max-w-6xl items-start gap-8 px-6 py-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] md:gap-14 md:py-16">
          <div className="md:pt-16">
            <h1 className="font-serif text-5xl leading-tight text-ink md:text-6xl">
              Child support,
              <br />
              <span className="italic text-primary">in the open.</span>
            </h1>
            <p className="mt-5 text-xl text-ink">Pick a state to begin.</p>
            <p className="mt-5 text-muted-foreground">
              By federal law,{" "}
              <span className="text-primary">a court starts from your state&apos;s guideline</span>.
              We estimate that number and show every step.
            </p>
            <p className="mt-6 font-mono text-xs uppercase tracking-widest text-primary">
              Open-source &middot; No signup, no paywall
            </p>
            <p className="mt-3 flex items-center gap-2 text-ink">
              <ShieldCheck aria-hidden className="size-5 shrink-0 text-primary" />
              Runs on your device. We keep nothing.
            </p>
          </div>
          <div id="calculators" className="scroll-mt-20">
            <StateTileMap />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-12">
        <StateList />
      </section>

      <section className="border-t border-rule bg-cream">
        <div className="mx-auto max-w-6xl px-6 py-10">
          <details className="border-b border-rule py-5">
            <summary className="cursor-pointer font-serif text-2xl text-ink">
              Why every state has one of these
            </summary>
            <div className="mt-5 space-y-5 text-[15px] leading-relaxed text-ink/90">
              <p>
                None of it is an accident. In 1975 the federal government built the child support
                enforcement program. In 1984 it told the states to write guidelines. In 1988 the
                Family Support Act made those guidelines a rebuttable presumption — the number the
                guideline produces is the number the court starts from, and a judge can depart from
                it only with a written finding that it would be unjust. The same law put the
                guidelines on a clock: every state must review them at least once every four years.
              </p>
              <p>
                That four-year clock is why the numbers move — quietly, a state at a time. It's why
                a calculator has to be checked against each state's current official tool, not last
                cycle's. We do that in the open. When we found our Louisiana figures running on a
                superseded schedule, we said so and fixed it; the corrected states carry a mark, and
                their detail says what changed.
              </p>
              <p>
                Most states share one model — income shares. A few use a percentage of one parent's
                income. Three use the Melson formula. The law is mostly good. The tools that deliver
                it mostly aren't. That's the gap this closes.
              </p>
            </div>
          </details>
          <details className="border-b border-rule py-5">
            <summary className="cursor-pointer font-serif text-2xl text-ink">
              Why this exists
            </summary>
            <div className="mt-5 space-y-5 text-[15px] leading-relaxed text-ink/90">
              <p>
                Across the {LIVE_STATES.length} states live today, the official tools range from a
                macro-enabled Excel file that not every computer can run to mechanically simple
                calculations that rarely produce a shared worksheet a court can read. The law is on
                the books. Practitioners do excellent work. The tooling hasn't kept up.
              </p>
              <p>
                These calculators are an attempt to close that gap. Every dollar number traces back
                to the rule that authorizes it. Every worksheet is structured the way a court
                expects to see it. Every line of code is{" "}
                <a
                  href={GITHUB_URL}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="underline decoration-rule underline-offset-2 hover:text-primary hover:decoration-primary"
                >
                  open
                </a>{" "}
                for anyone — practitioner, party, judge, academic, or competing firm — to audit,
                fork, or improve.
              </p>
              <p>
                The project is maintained by{" "}
                <a
                  href={FIRM_URL}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="underline decoration-rule underline-offset-2 hover:text-primary hover:decoration-primary"
                >
                  TCB Law, PLLC
                </a>
                , but it is not a TCB Law product. Civic legal infrastructure should not be
                proprietary. If you spot an interpretation of the rules that needs correcting in any
                of the live states,{" "}
                <a
                  href={GITHUB_ISSUES_URL}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="underline decoration-rule underline-offset-2 hover:text-primary hover:decoration-primary"
                >
                  file an issue
                </a>{" "}
                and we'll fix it. The calculator improves through community input, not through
                gatekeeping by any single firm.
              </p>
            </div>
          </details>
        </div>
      </section>
    </div>
  );
}
