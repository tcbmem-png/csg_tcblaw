import { createFileRoute } from "@tanstack/react-router";
import { GuideAbout, guideHead } from "@/components/state-pages/guide";
import { NM_GUIDE } from "@/lib/calc/states/nm/guide";

export const Route = createFileRoute("/nm_/about")({
  head: () => guideHead(NM_GUIDE, "about"),
  component: () => <GuideAbout g={NM_GUIDE} />,
});
