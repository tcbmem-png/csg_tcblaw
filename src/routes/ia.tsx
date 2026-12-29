import { createFileRoute } from "@tanstack/react-router";
import { IaCalculator } from "@/components/ia/ia-calculator";

const DESCRIPTION =
  "Calculate Iowa child support under chapter 9 of the Iowa Court Rules, with the state's schedule, low-income step, overnights and child care.";

export const Route = createFileRoute("/ia")({
  head: () => ({
    meta: [
      { title: "Iowa Child Support Calculator — TCB Law" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Iowa Child Support Calculator" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: "https://childsupport.tcblaw.org/ia" },
    ],
    links: [{ rel: "canonical", href: "https://childsupport.tcblaw.org/ia" }],
  }),
  component: IaCalculator,
});
