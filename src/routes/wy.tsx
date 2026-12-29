import { createFileRoute } from "@tanstack/react-router";
import { WyCalculator } from "@/components/wy/wy-calculator";

const DESCRIPTION =
  "Calculate Wyoming child support under Wyo. Stat. § 20-2-304: both parents' net income, shared and split time, and the self-support reserve. Free, no signup.";

export const Route = createFileRoute("/wy")({
  head: () => ({
    meta: [
      { title: "Wyoming Child Support Calculator — TCB Law" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Wyoming Child Support Calculator" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: "https://childsupport.tcblaw.org/wy" },
    ],
    links: [{ rel: "canonical", href: "https://childsupport.tcblaw.org/wy" }],
  }),
  component: WyCalculator,
});
