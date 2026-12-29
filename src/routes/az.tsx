import { createFileRoute } from "@tanstack/react-router";
import { AzCalculator } from "@/components/az/az-calculator";

const DESCRIPTION =
  "Calculate Arizona child support under the Arizona Child Support Guidelines: both parents' income, parenting time, shared costs and the self-support reserve. Free, no signup.";

export const Route = createFileRoute("/az")({
  head: () => ({
    meta: [
      { title: "Arizona Child Support Calculator — TCB Law" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Arizona Child Support Calculator" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: "https://childsupport.tcblaw.org/az" },
    ],
    links: [{ rel: "canonical", href: "https://childsupport.tcblaw.org/az" }],
  }),
  component: AzCalculator,
});
