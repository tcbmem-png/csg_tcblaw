import { createFileRoute } from "@tanstack/react-router";
import { InCalculator } from "@/components/in/in-calculator";

const DESCRIPTION =
  "Calculate Indiana child support under the Indiana Child Support Guidelines, with weekly income, child care, health insurance and the parenting time credit.";

export const Route = createFileRoute("/in")({
  head: () => ({
    meta: [
      { title: "Indiana Child Support Calculator — TCB Law" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Indiana Child Support Calculator" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: "https://childsupport.tcblaw.org/in" },
    ],
    links: [{ rel: "canonical", href: "https://childsupport.tcblaw.org/in" }],
  }),
  component: InCalculator,
});
