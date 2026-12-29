import { createFileRoute } from "@tanstack/react-router";
import { GuideAbout, guideHead } from "@/components/state-pages/guide";
import { NJ_GUIDE } from "@/lib/calc/states/nj/guide";

export const Route = createFileRoute("/nj_/about")({
  head: () => guideHead(NJ_GUIDE, "about"),
  component: () => <GuideAbout g={NJ_GUIDE} />,
});
