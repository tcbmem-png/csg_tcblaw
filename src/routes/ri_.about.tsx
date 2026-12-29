import { createFileRoute } from "@tanstack/react-router";
import { GuideAbout, guideHead } from "@/components/state-pages/guide";
import { RI_GUIDE } from "@/lib/calc/states/ri/guide";

export const Route = createFileRoute("/ri_/about")({
  head: () => guideHead(RI_GUIDE, "about"),
  component: () => <GuideAbout g={RI_GUIDE} />,
});
