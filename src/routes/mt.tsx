import { createFileRoute } from "@tanstack/react-router";
import { MtCalculator } from "@/components/mt/mt-calculator";

const DESCRIPTION =
  "Calculate Montana child support with the state's 2026 tables. Free, private, and nothing to sign up for.";

export const Route = createFileRoute("/mt")({
  head: () => ({
    meta: [
      { title: "Montana Child Support Calculator — TCB Law" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Montana Child Support Calculator" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: "https://childsupport.tcblaw.org/mt" },
    ],
    links: [{ rel: "canonical", href: "https://childsupport.tcblaw.org/mt" }],
  }),
  component: MtCalculator,
});
