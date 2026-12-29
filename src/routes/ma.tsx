import { createFileRoute } from "@tanstack/react-router";
import { MaCalculator } from "@/components/ma/ma-calculator";

const DESCRIPTION =
  "Calculate Massachusetts child support under the guidelines effective December 1, 2025: weekly gross income, Tables A to C, shares and child care.";

export const Route = createFileRoute("/ma")({
  head: () => ({
    meta: [
      { title: "Massachusetts Child Support Calculator — TCB Law" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Massachusetts Child Support Calculator" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: "https://childsupport.tcblaw.org/ma" },
    ],
    links: [{ rel: "canonical", href: "https://childsupport.tcblaw.org/ma" }],
  }),
  component: MaCalculator,
});
