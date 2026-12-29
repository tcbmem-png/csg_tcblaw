import { createFileRoute } from "@tanstack/react-router";
import { GuideAbout, guideHead } from "@/components/state-pages/guide";
import { ND_GUIDE } from "@/lib/calc/states/nd/guide";

export const Route = createFileRoute("/nd_/about")({
  head: () => guideHead(ND_GUIDE, "about"),
  component: () => <GuideAbout g={ND_GUIDE} />,
});
