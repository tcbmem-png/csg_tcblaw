import { createFileRoute } from "@tanstack/react-router";
import { CoCalculator } from "@/components/co/co-calculator";

const DESCRIPTION =
  "Calculate Colorado child support under the rules that took effect March 1, 2026. Free, private, and nothing to sign up for.";

export const Route = createFileRoute("/co")({
  head: () => ({
    meta: [
      { title: "Colorado Child Support Calculator — TCB Law" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Colorado Child Support Calculator" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: "https://childsupport.tcblaw.org/co" },
    ],
    links: [{ rel: "canonical", href: "https://childsupport.tcblaw.org/co" }],
  }),
  component: CoCalculator,
});
