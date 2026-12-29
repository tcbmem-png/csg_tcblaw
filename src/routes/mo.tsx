import { createFileRoute } from "@tanstack/react-router";
import { MoCalculator } from "@/components/mo/mo-calculator";

const DESCRIPTION =
  "Free Missouri child support calculator. Form 14 math under Supreme Court Rule 88.01, with every line shown.";

export const Route = createFileRoute("/mo")({
  head: () => ({
    meta: [
      { title: "Missouri Child Support Calculator — TCB Law" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Missouri Child Support Calculator" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: "https://childsupport.tcblaw.org/mo" },
    ],
    links: [{ rel: "canonical", href: "https://childsupport.tcblaw.org/mo" }],
  }),
  component: MoCalculator,
});
