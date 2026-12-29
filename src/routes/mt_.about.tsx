import { createFileRoute } from "@tanstack/react-router";
import { GuideAbout, guideHead } from "@/components/state-pages/guide";
import { MT_GUIDE } from "@/lib/calc/states/mt/guide";

export const Route = createFileRoute("/mt_/about")({
  head: () => guideHead(MT_GUIDE, "about"),
  component: () => <GuideAbout g={MT_GUIDE} />,
});
