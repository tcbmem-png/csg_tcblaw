import { createFileRoute } from "@tanstack/react-router";
import { OhCalculator } from "@/components/oh/oh-calculator";

const DESCRIPTION =
  "Calculate Ohio child support under R.C. Chapter 3119, with yearly income, the self-sufficiency reserve, child care, 90 nights or more and cash medical support.";

export const Route = createFileRoute("/oh")({
  head: () => ({
    meta: [
      { title: "Ohio Child Support Calculator — TCB Law" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Ohio Child Support Calculator" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: "https://childsupport.tcblaw.org/oh" },
    ],
    links: [{ rel: "canonical", href: "https://childsupport.tcblaw.org/oh" }],
  }),
  component: OhCalculator,
});
