import { createFileRoute } from "@tanstack/react-router";
import { OrCalculator } from "@/components/or/or-calculator";

const DESCRIPTION =
  "Calculate Oregon child support under OAR ch. 137, div. 50: both parents' income, overnights, child care, health coverage and the $100 minimum. Free, no signup.";

export const Route = createFileRoute("/or")({
  head: () => ({
    meta: [
      { title: "Oregon Child Support Calculator — TCB Law" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Oregon Child Support Calculator" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: "https://childsupport.tcblaw.org/or" },
    ],
    links: [{ rel: "canonical", href: "https://childsupport.tcblaw.org/or" }],
  }),
  component: OrCalculator,
});
