import { createFileRoute } from "@tanstack/react-router";
import { WvCalculator } from "@/components/wv/wv-calculator";

const DESCRIPTION =
  "Calculate West Virginia child support under Code § 48-13-101. Free and private.";

export const Route = createFileRoute("/wv")({
  head: () => ({
    meta: [
      { title: "West Virginia Child Support Calculator — TCB Law" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "West Virginia Child Support Calculator" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: "https://childsupport.tcblaw.org/wv" },
    ],
    links: [{ rel: "canonical", href: "https://childsupport.tcblaw.org/wv" }],
  }),
  component: WvCalculator,
});
