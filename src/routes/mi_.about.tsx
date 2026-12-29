import { createFileRoute } from "@tanstack/react-router";
import { GuideAbout, guideHead } from "@/components/state-pages/guide";
import { MI_GUIDE } from "@/lib/calc/states/mi/guide";

export const Route = createFileRoute("/mi_/about")({
  head: () => guideHead(MI_GUIDE, "about"),
  component: () => <GuideAbout g={MI_GUIDE} />,
});
