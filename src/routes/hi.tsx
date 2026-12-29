import { createFileRoute } from "@tanstack/react-router";
import { HiCalculator } from "@/components/hi/hi-calculator";

const DESCRIPTION =
  "Calculate Hawaii child support on the 2024 guidelines. Free, private, and nothing to sign up for.";

export const Route = createFileRoute("/hi")({
  head: () => ({
    meta: [
      { title: "Hawaii Child Support Calculator — TCB Law" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Hawaii Child Support Calculator" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: "https://childsupport.tcblaw.org/hi" },
    ],
    links: [{ rel: "canonical", href: "https://childsupport.tcblaw.org/hi" }],
  }),
  component: HiCalculator,
});
