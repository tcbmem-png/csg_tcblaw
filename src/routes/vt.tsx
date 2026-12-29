import { createFileRoute } from "@tanstack/react-router";
import { VtCalculator } from "@/components/vt/vt-calculator";

const DESCRIPTION =
  "Calculate Vermont child support with the state's own tax and expenditure tables under 15 V.S.A. § 654. Free, private, and nothing to sign up for.";

export const Route = createFileRoute("/vt")({
  head: () => ({
    meta: [
      { title: "Vermont Child Support Calculator — TCB Law" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Vermont Child Support Calculator" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: "https://childsupport.tcblaw.org/vt" },
    ],
    links: [{ rel: "canonical", href: "https://childsupport.tcblaw.org/vt" }],
  }),
  component: VtCalculator,
});
