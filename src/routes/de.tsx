import { createFileRoute } from "@tanstack/react-router";
import { DeCalculator } from "@/components/de/de-calculator";

const DESCRIPTION =
  "Calculate Delaware child support with the Melson formula: each parent's own needs, the children's needs, then a share of what is left. Free, no signup.";

export const Route = createFileRoute("/de")({
  head: () => ({
    meta: [
      { title: "Delaware Child Support Calculator — TCB Law" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Delaware Child Support Calculator" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: "https://childsupport.tcblaw.org/de" },
    ],
    links: [{ rel: "canonical", href: "https://childsupport.tcblaw.org/de" }],
  }),
  component: DeCalculator,
});
