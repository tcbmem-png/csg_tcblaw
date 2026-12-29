import { createFileRoute } from "@tanstack/react-router";
import { OkCalculator } from "@/components/ok/ok-calculator";

const DESCRIPTION =
  "Calculate Oklahoma child support under 43 O.S. §§ 118 to 119: gross income, the schedule, parenting time from 121 overnights, child care and insurance. Free, no signup.";

export const Route = createFileRoute("/ok")({
  head: () => ({
    meta: [
      { title: "Oklahoma Child Support Calculator — TCB Law" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Oklahoma Child Support Calculator" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: "https://childsupport.tcblaw.org/ok" },
    ],
    links: [{ rel: "canonical", href: "https://childsupport.tcblaw.org/ok" }],
  }),
  component: OkCalculator,
});
