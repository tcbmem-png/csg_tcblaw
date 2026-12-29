import { createFileRoute } from "@tanstack/react-router";
import { CtCalculator } from "@/components/ct/ct-calculator";

const DESCRIPTION =
  "Calculate Connecticut child support under the guidelines effective August 1, 2026: net weekly income, the schedule, shares and the low-income area.";

export const Route = createFileRoute("/ct")({
  head: () => ({
    meta: [
      { title: "Connecticut Child Support Calculator — TCB Law" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Connecticut Child Support Calculator" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: "https://childsupport.tcblaw.org/ct" },
    ],
    links: [{ rel: "canonical", href: "https://childsupport.tcblaw.org/ct" }],
  }),
  component: CtCalculator,
});
