import { createFileRoute } from "@tanstack/react-router";
import { WaHonestAssessment } from "@/components/wa/wa-honest-assessment";

const DESCRIPTION =
  "What Washington's own child support calculator gets right, and what this cited worksheet adds.";

export const Route = createFileRoute("/wa_/about")({
  head: () => ({
    meta: [
      { title: "About the Washington Child Support Worksheet" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "About the Washington Child Support Worksheet" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: "https://childsupport.tcblaw.org/wa/about" },
    ],
    links: [{ rel: "canonical", href: "https://childsupport.tcblaw.org/wa/about" }],
  }),
  component: WaHonestAssessment,
});
