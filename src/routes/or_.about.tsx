import { createFileRoute } from "@tanstack/react-router";
import { GuideAbout, guideHead } from "@/components/state-pages/guide";
import { OR_GUIDE } from "@/lib/calc/states/or/guide";

export const Route = createFileRoute("/or_/about")({
  head: () => guideHead(OR_GUIDE, "about"),
  component: () => <GuideAbout g={OR_GUIDE} />,
});
