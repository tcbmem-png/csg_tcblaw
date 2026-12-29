import { createFileRoute } from "@tanstack/react-router";
import { RiCalculator } from "@/components/ri/ri-calculator";

const DESCRIPTION =
  "Calculate Rhode Island child support under Family Court Administrative Order 2023-02. Free, private, and nothing to sign up for.";

export const Route = createFileRoute("/ri")({
  head: () => ({
    meta: [
      { title: "Rhode Island Child Support Calculator — TCB Law" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Rhode Island Child Support Calculator" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: "https://childsupport.tcblaw.org/ri" },
    ],
    links: [{ rel: "canonical", href: "https://childsupport.tcblaw.org/ri" }],
  }),
  component: RiCalculator,
});
