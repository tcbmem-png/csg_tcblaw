import { createFileRoute } from "@tanstack/react-router";
import { NdCalculator } from "@/components/nd/nd-calculator";

const DESCRIPTION =
  "Calculate North Dakota child support under chapter 75-02-04.1: net income, the schedule, extended parenting time, equal residential responsibility and other families. Free, no signup.";

export const Route = createFileRoute("/nd")({
  head: () => ({
    meta: [
      { title: "North Dakota Child Support Calculator — TCB Law" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "North Dakota Child Support Calculator" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: "https://childsupport.tcblaw.org/nd" },
    ],
    links: [{ rel: "canonical", href: "https://childsupport.tcblaw.org/nd" }],
  }),
  component: NdCalculator,
});
