import { createFileRoute } from "@tanstack/react-router";
import { GuideAbout, guideHead } from "@/components/state-pages/guide";
import { IA_GUIDE } from "@/lib/calc/states/ia/guide";

export const Route = createFileRoute("/ia_/about")({
  head: () => guideHead(IA_GUIDE, "about"),
  component: () => <GuideAbout g={IA_GUIDE} />,
});
