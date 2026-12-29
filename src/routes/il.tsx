import { createFileRoute } from "@tanstack/react-router";
import { IlCalculator } from "@/components/il/il-calculator";

const DESCRIPTION =
  "Calculate Illinois child support under 750 ILCS 5/505: net income, the state's schedule, and shared care under the 2027 rule that starts at 110 overnights.";

export const Route = createFileRoute("/il")({
  head: () => ({
    meta: [
      { title: "Illinois Child Support Calculator — TCB Law" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Illinois Child Support Calculator" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: "https://childsupport.tcblaw.org/il" },
    ],
    links: [{ rel: "canonical", href: "https://childsupport.tcblaw.org/il" }],
  }),
  component: IlCalculator,
});
