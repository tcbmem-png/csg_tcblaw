import { createFileRoute } from "@tanstack/react-router";
import { UtCalculator } from "@/components/ut/ut-calculator";

const DESCRIPTION =
  "Calculate Utah child support under Utah Code Title 81: sole, joint and split custody, the low income table and the 2027 child care award. Free, no signup.";

export const Route = createFileRoute("/ut")({
  head: () => ({
    meta: [
      { title: "Utah Child Support Calculator — TCB Law" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Utah Child Support Calculator" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: "https://childsupport.tcblaw.org/ut" },
    ],
    links: [{ rel: "canonical", href: "https://childsupport.tcblaw.org/ut" }],
  }),
  component: UtCalculator,
});
