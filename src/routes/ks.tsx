import { createFileRoute } from "@tanstack/react-router";
import { KsCalculator } from "@/components/ks/ks-calculator";

const DESCRIPTION =
  "Calculate Kansas child support under the guidelines in force since July 1, 2025. Free and private.";

export const Route = createFileRoute("/ks")({
  head: () => ({
    meta: [
      { title: "Kansas Child Support Calculator — TCB Law" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Kansas Child Support Calculator" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: "https://childsupport.tcblaw.org/ks" },
    ],
    links: [{ rel: "canonical", href: "https://childsupport.tcblaw.org/ks" }],
  }),
  component: KsCalculator,
});
