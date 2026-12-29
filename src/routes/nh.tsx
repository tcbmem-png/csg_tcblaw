import { createFileRoute } from "@tanstack/react-router";
import { NhCalculator } from "@/components/nh/nh-calculator";

const DESCRIPTION =
  "Calculate New Hampshire child support under RSA 458-C, with both parents' net income, the self-support reserve, child care and medical costs.";

export const Route = createFileRoute("/nh")({
  head: () => ({
    meta: [
      { title: "New Hampshire Child Support Calculator — TCB Law" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "New Hampshire Child Support Calculator" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: "https://childsupport.tcblaw.org/nh" },
    ],
    links: [{ rel: "canonical", href: "https://childsupport.tcblaw.org/nh" }],
  }),
  component: NhCalculator,
});
