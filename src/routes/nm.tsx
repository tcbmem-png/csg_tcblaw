import { createFileRoute } from "@tanstack/react-router";
import { NmCalculator } from "@/components/nm/nm-calculator";

const DESCRIPTION =
  "Calculate New Mexico child support under § 40-4-11.1: both parents' gross income, the self-support reserve, and Worksheets A and B. Free, no signup.";

export const Route = createFileRoute("/nm")({
  head: () => ({
    meta: [
      { title: "New Mexico Child Support Calculator — TCB Law" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "New Mexico Child Support Calculator" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: "https://childsupport.tcblaw.org/nm" },
    ],
    links: [{ rel: "canonical", href: "https://childsupport.tcblaw.org/nm" }],
  }),
  component: NmCalculator,
});
