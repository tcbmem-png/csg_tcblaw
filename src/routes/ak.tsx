import { createFileRoute } from "@tanstack/react-router";
import { AkCalculator } from "@/components/ak/ak-calculator";

const DESCRIPTION =
  "Calculate Alaska child support under Civil Rule 90.3: primary, shared, divided and hybrid custody, with the deductions and limits. Free, no signup.";

export const Route = createFileRoute("/ak")({
  head: () => ({
    meta: [
      { title: "Alaska Child Support Calculator — TCB Law" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Alaska Child Support Calculator" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: "https://childsupport.tcblaw.org/ak" },
    ],
    links: [{ rel: "canonical", href: "https://childsupport.tcblaw.org/ak" }],
  }),
  component: AkCalculator,
});
