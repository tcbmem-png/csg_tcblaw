import { createFileRoute } from "@tanstack/react-router";
import { GuideAbout, guideHead } from "@/components/state-pages/guide";
import { SC_GUIDE } from "@/lib/calc/states/sc/guide";

export const Route = createFileRoute("/sc_/about")({
  head: () => guideHead(SC_GUIDE, "about"),
  component: () => <GuideAbout g={SC_GUIDE} />,
});
