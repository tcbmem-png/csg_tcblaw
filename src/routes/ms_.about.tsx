import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/ms_/about")({
  head: () => ({
    meta: [
      { title: "About — MS Child Support Calculator" },
      {
        name: "description",
        content:
          "About the MS Child Support Calculator by TCB Law: statutory percentages, deviation factors, and limitations.",
      },
      { property: "og:title", content: "About the MS Child Support Calculator" },
      {
        property: "og:description",
        content:
          "Built and maintained by TCB Law, PLLC. Implements Miss. Code Ann. §§ 43-19-101 and 43-19-103.",
      },
      { property: "og:url", content: "https://childsupport.tcblaw.org/ms/about" },
    ],
    links: [{ rel: "canonical", href: "https://childsupport.tcblaw.org/ms/about" }],
  }),
  component: About,
});

function About() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-12 leading-relaxed text-ink">
      <h1 className="font-serif text-4xl">About this calculator</h1>

      <h2 className="mt-8 font-serif text-2xl">Source of truth</h2>
      <p className="mt-3">
        The calculator implements Miss. Code Ann. § 43-19-101 (the presumptive
        percentage-of-income guideline) and § 43-19-103 (the ten statutory
        deviation criteria). It produces a worksheet showing the AGI
        computation, presumptive award, threshold findings, and any
        deviations the user has elected to apply.
      </p>

      <h2 className="mt-8 font-serif text-2xl">Recent statutory changes</h2>
      <p className="mt-3">
        The calculator reflects two relatively recent amendments to Mississippi's
        child support framework: (1) the 2022 imputation amendment at §
        43-19-101(5) (HB 1067), which requires imputed-income findings to rest
        on specific fact-gathering rather than a default amount; and (2) §
        43-19-36 (SB 2082, 2023), which suspends the support obligation by
        operation of law during incarceration exceeding 180 days, subject to
        three statutory carve-outs and a means-to-pay exception. Both are
        wired into the inputs form and the worksheet.
      </p>

      <h2 className="mt-8 font-serif text-2xl">What this does NOT do</h2>
      <ul className="mt-3 list-disc space-y-1 pl-6">
        <li>Alimony or spousal support</li>
        <li>Retroactive support computations</li>
        <li>Split parenting (children with different primary custodial parents)</li>
        <li>Emancipation timing or future child-aging-out projections</li>
        <li>Any pending amendment to § 43-19-101 (e.g., SB 2505) until enacted</li>
      </ul>

      <h2 className="mt-8 font-serif text-2xl">Other states</h2>
      <p className="mt-3">
        Calculators for seven Southeastern states are on the{" "}
        <a href="/" className="underline">state picker</a>, with more planned.
      </p>

      <h2 className="mt-8 font-serif text-2xl">Disclaimer</h2>
      <p className="mt-3 text-sm text-muted-foreground">
        This tool produces an estimate based on the inputs you provide. It is
        not legal advice and does not create an attorney-client relationship.
        Consult a licensed Mississippi attorney before relying on any number
        produced by this calculator.
      </p>

      <h2 className="mt-8 font-serif text-2xl">Maintained by</h2>
      <p className="mt-3">TCB Law, PLLC.</p>
    </div>
  );
}
