import { createFileRoute } from "@tanstack/react-router";
import { NeCalculator } from "@/components/ne/ne-calculator";

const DESCRIPTION =
  "Calculate Nebraska child support under Neb. Ct. R. § 4-201: net income, the court's table, joint custody and the amount the paying parent keeps.";

export const Route = createFileRoute("/ne")({
  head: () => ({
    meta: [
      { title: "Nebraska Child Support Calculator — TCB Law" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Nebraska Child Support Calculator" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: "https://childsupport.tcblaw.org/ne" },
    ],
    links: [{ rel: "canonical", href: "https://childsupport.tcblaw.org/ne" }],
  }),
  component: NeCalculator,
});
