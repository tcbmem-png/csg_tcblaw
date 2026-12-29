import { createFileRoute } from "@tanstack/react-router";
import { GuideAbout, guideHead } from "@/components/state-pages/guide";
import { NE_GUIDE } from "@/lib/calc/states/ne/guide";

export const Route = createFileRoute("/ne_/about")({
  head: () => guideHead(NE_GUIDE, "about"),
  component: () => <GuideAbout g={NE_GUIDE} />,
});
