import { createFileRoute } from "@tanstack/react-router";
import { GuideAbout, guideHead } from "@/components/state-pages/guide";
import { IN_GUIDE } from "@/lib/calc/states/in/guide";

export const Route = createFileRoute("/in_/about")({
  head: () => guideHead(IN_GUIDE, "about"),
  component: () => <GuideAbout g={IN_GUIDE} />,
});
