import { createFileRoute } from "@tanstack/react-router";
import { PaCalculator } from "@/components/pa/pa-calculator";

const DESCRIPTION =
  "Calculate Pennsylvania child support under Rule 1910.16: both parents' net income, the low-income test, shared custody and child care. Free, no signup.";

export const Route = createFileRoute("/pa")({
  head: () => ({
    meta: [
      { title: "Pennsylvania Child Support Calculator — TCB Law" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Pennsylvania Child Support Calculator" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: "https://childsupport.tcblaw.org/pa" },
    ],
    links: [{ rel: "canonical", href: "https://childsupport.tcblaw.org/pa" }],
  }),
  component: PaCalculator,
});
