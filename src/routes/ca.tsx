import { createFileRoute } from "@tanstack/react-router";
import { CaCalculator } from "@/components/ca/ca-calculator";

const DESCRIPTION =
  "Calculate California child support under Family Code section 4055: net disposable income, parenting time, the low-income adjustment and shared costs. Free, no signup.";

export const Route = createFileRoute("/ca")({
  head: () => ({
    meta: [
      { title: "California Child Support Calculator — TCB Law" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "California Child Support Calculator" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: "https://childsupport.tcblaw.org/ca" },
    ],
    links: [{ rel: "canonical", href: "https://childsupport.tcblaw.org/ca" }],
  }),
  component: CaCalculator,
});
