import { createFileRoute } from "@tanstack/react-router";
import { WaWorksheetSurface } from "@/components/wa/wa-worksheet-surface";

const DESCRIPTION =
  "Washington child support, worked line by line on the State's worksheet with the RCW, WAC and case law for each number. Checked against the State's own calculator. Free, no signup.";

export const Route = createFileRoute("/wa")({
  head: () => ({
    meta: [
      { title: "Washington Child Support Worksheet, cited — TCB Law" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Washington Child Support Worksheet, cited — TCB Law" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: "https://childsupport.tcblaw.org/wa" },
    ],
    links: [{ rel: "canonical", href: "https://childsupport.tcblaw.org/wa" }],
  }),
  component: WaWorksheetSurface,
});
