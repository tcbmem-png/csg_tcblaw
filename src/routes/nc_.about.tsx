import { createFileRoute } from "@tanstack/react-router";
import { GuideAbout, guideHead } from "@/components/state-pages/guide";
import { NC_GUIDE } from "@/lib/calc/states/nc/guide";

export const Route = createFileRoute("/nc_/about")({
  head: () => guideHead(NC_GUIDE, "about"),
  component: () => <GuideAbout g={NC_GUIDE} />,
});
