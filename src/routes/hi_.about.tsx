import { createFileRoute } from "@tanstack/react-router";
import { GuideAbout, guideHead } from "@/components/state-pages/guide";
import { HI_GUIDE } from "@/lib/calc/states/hi/guide";

export const Route = createFileRoute("/hi_/about")({
  head: () => guideHead(HI_GUIDE, "about"),
  component: () => <GuideAbout g={HI_GUIDE} />,
});
