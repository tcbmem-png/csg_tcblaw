import { createFileRoute } from "@tanstack/react-router";
import { NyCalculator } from "@/components/ny/ny-calculator";

const DESCRIPTION =
  "Calculate New York child support under the Child Support Standards Act: both incomes, the 2026 cap, the self-support reserve, child care and health insurance. Free, no signup.";

export const Route = createFileRoute("/ny")({
  head: () => ({
    meta: [
      { title: "New York Child Support Calculator — TCB Law" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "New York Child Support Calculator" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: "https://childsupport.tcblaw.org/ny" },
    ],
    links: [{ rel: "canonical", href: "https://childsupport.tcblaw.org/ny" }],
  }),
  component: NyCalculator,
});
