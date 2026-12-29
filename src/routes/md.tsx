import { createFileRoute } from "@tanstack/react-router";
import { MdCalculator } from "@/components/md/md-calculator";

const DESCRIPTION =
  "Calculate Maryland child support under Family Law § 12-204: both parents' income, 92 or more nights with each, child care and health insurance. Free, no signup.";

export const Route = createFileRoute("/md")({
  head: () => ({
    meta: [
      { title: "Maryland Child Support Calculator — TCB Law" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Maryland Child Support Calculator" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: "https://childsupport.tcblaw.org/md" },
    ],
    links: [{ rel: "canonical", href: "https://childsupport.tcblaw.org/md" }],
  }),
  component: MdCalculator,
});
