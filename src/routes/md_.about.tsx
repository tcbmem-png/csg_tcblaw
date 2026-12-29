import { createFileRoute } from "@tanstack/react-router";
import { GuideAbout, guideHead } from "@/components/state-pages/guide";
import { MD_GUIDE } from "@/lib/calc/states/md/guide";

export const Route = createFileRoute("/md_/about")({
  head: () => guideHead(MD_GUIDE, "about"),
  component: () => <GuideAbout g={MD_GUIDE} />,
});
