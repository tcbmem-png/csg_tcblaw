import { createFileRoute } from "@tanstack/react-router";
import { GuideAbout, guideHead } from "@/components/state-pages/guide";
import { MN_GUIDE } from "@/lib/calc/states/mn/guide";

export const Route = createFileRoute("/mn_/about")({
  head: () => guideHead(MN_GUIDE, "about"),
  component: () => <GuideAbout g={MN_GUIDE} />,
});
