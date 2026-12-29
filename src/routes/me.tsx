import { createFileRoute } from "@tanstack/react-router";
import { MeCalculator } from "@/components/me/me-calculator";

const DESCRIPTION =
  "Calculate Maine child support with the state's table and worksheets under 19-A M.R.S. § 2006. Free, private, and nothing to sign up for.";

export const Route = createFileRoute("/me")({
  head: () => ({
    meta: [
      { title: "Maine Child Support Calculator — TCB Law" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Maine Child Support Calculator" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: "https://childsupport.tcblaw.org/me" },
    ],
    links: [{ rel: "canonical", href: "https://childsupport.tcblaw.org/me" }],
  }),
  component: MeCalculator,
});
