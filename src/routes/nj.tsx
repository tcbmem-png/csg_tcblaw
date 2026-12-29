import { createFileRoute } from "@tanstack/react-router";
import { NjCalculator } from "@/components/nj/nj-calculator";

const DESCRIPTION =
  "Calculate New Jersey child support under Rule 5:6A: the courts' tax table, the schedule, shared parenting and the self-support reserve.";

export const Route = createFileRoute("/nj")({
  head: () => ({
    meta: [
      { title: "New Jersey Child Support Calculator — TCB Law" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "New Jersey Child Support Calculator" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: "https://childsupport.tcblaw.org/nj" },
    ],
    links: [{ rel: "canonical", href: "https://childsupport.tcblaw.org/nj" }],
  }),
  component: NjCalculator,
});
