import { createFileRoute } from "@tanstack/react-router";
import { NeedMap } from "@/components/need/need-map";

export const Route = createFileRoute("/map")({
  head: () => ({
    meta: [
      { title: "Where a free child support tool helps most — TCB Law" },
      {
        name: "description",
        content:
          "All 50 states and DC, scored by how much help is missing and how easy a free child support tool would be to run.",
      },
    ],
    links: [{ rel: "canonical", href: "https://childsupport.tcblaw.org/map" }],
  }),
  component: NeedMap,
});
