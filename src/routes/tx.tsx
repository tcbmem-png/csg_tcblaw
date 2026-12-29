import { createFileRoute } from "@tanstack/react-router";
import { TxCalculator } from "@/components/tx/tx-calculator";

const DESCRIPTION =
  "Calculate Texas child support under Family Code chapter 154: net resources after taxes, the percentage for the number of children, other children, and medical support. Free, no signup.";

export const Route = createFileRoute("/tx")({
  head: () => ({
    meta: [
      { title: "Texas Child Support Calculator — TCB Law" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Texas Child Support Calculator" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: "https://childsupport.tcblaw.org/tx" },
    ],
    links: [{ rel: "canonical", href: "https://childsupport.tcblaw.org/tx" }],
  }),
  component: TxCalculator,
});
