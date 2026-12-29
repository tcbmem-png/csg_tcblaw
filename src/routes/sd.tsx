import { createFileRoute } from "@tanstack/react-router";
import { SdCalculator } from "@/components/sd/sd-calculator";

const DESCRIPTION =
  "Calculate South Dakota child support under SDCL 25-7-6.2: both parents' net income, the low-income comparison, overnights and shared parenting. Free, no signup.";

export const Route = createFileRoute("/sd")({
  head: () => ({
    meta: [
      { title: "South Dakota Child Support Calculator — TCB Law" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "South Dakota Child Support Calculator" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: "https://childsupport.tcblaw.org/sd" },
    ],
    links: [{ rel: "canonical", href: "https://childsupport.tcblaw.org/sd" }],
  }),
  component: SdCalculator,
});
