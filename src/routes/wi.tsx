import { createFileRoute } from "@tanstack/react-router";
import { WiCalculator } from "@/components/wi/wi-calculator";

const DESCRIPTION =
  "Calculate Wisconsin child support under chapter DCF 150: the percentage standard, shared and split placement, and the 2026 low-income schedule. Free, no signup.";

export const Route = createFileRoute("/wi")({
  head: () => ({
    meta: [
      { title: "Wisconsin Child Support Calculator — TCB Law" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Wisconsin Child Support Calculator" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: "https://childsupport.tcblaw.org/wi" },
    ],
    links: [{ rel: "canonical", href: "https://childsupport.tcblaw.org/wi" }],
  }),
  component: WiCalculator,
});
