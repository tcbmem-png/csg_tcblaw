import { createFileRoute } from "@tanstack/react-router";
import { IdCalculator } from "@/components/id/id-calculator";

const DESCRIPTION =
  "Calculate Idaho child support under Idaho Rule of Family Law Procedure 120: both parents' income, shared, split and mixed custody, and other children. Free, no signup.";

export const Route = createFileRoute("/id")({
  head: () => ({
    meta: [
      { title: "Idaho Child Support Calculator — TCB Law" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Idaho Child Support Calculator" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: "https://childsupport.tcblaw.org/id" },
    ],
    links: [{ rel: "canonical", href: "https://childsupport.tcblaw.org/id" }],
  }),
  component: IdCalculator,
});
