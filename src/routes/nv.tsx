import { createFileRoute } from "@tanstack/react-router";
import { NvCalculator } from "@/components/nv/nv-calculator";

const DESCRIPTION =
  "Calculate Nevada child support under NAC chapter 425: the income tiers, joint custody offset, and the 2026 low-income schedule. Free, no signup.";

export const Route = createFileRoute("/nv")({
  head: () => ({
    meta: [
      { title: "Nevada Child Support Calculator — TCB Law" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Nevada Child Support Calculator" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: "https://childsupport.tcblaw.org/nv" },
    ],
    links: [{ rel: "canonical", href: "https://childsupport.tcblaw.org/nv" }],
  }),
  component: NvCalculator,
});
