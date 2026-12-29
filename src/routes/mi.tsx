import { createFileRoute } from "@tanstack/react-router";
import { MiCalculator } from "@/components/mi/mi-calculator";

const DESCRIPTION =
  "Calculate Michigan child support under the 2025 Michigan Child Support Formula, with net income, overnights, low income, medical costs and child care.";

export const Route = createFileRoute("/mi")({
  head: () => ({
    meta: [
      { title: "Michigan Child Support Calculator — TCB Law" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Michigan Child Support Calculator" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: "https://childsupport.tcblaw.org/mi" },
    ],
    links: [{ rel: "canonical", href: "https://childsupport.tcblaw.org/mi" }],
  }),
  component: MiCalculator,
});
