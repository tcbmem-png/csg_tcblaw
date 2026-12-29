import { createFileRoute } from "@tanstack/react-router";
import { MnCalculator } from "@/components/mn/mn-calculator";

const DESCRIPTION =
  "Calculate Minnesota child support under Minn. Stat. ch. 518A: both parents' income, overnights, child care, health coverage and the self-support reserve. Free, no signup.";

export const Route = createFileRoute("/mn")({
  head: () => ({
    meta: [
      { title: "Minnesota Child Support Calculator — TCB Law" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Minnesota Child Support Calculator" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: "https://childsupport.tcblaw.org/mn" },
    ],
    links: [{ rel: "canonical", href: "https://childsupport.tcblaw.org/mn" }],
  }),
  component: MnCalculator,
});
