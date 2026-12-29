import { createFileRoute } from "@tanstack/react-router";
import { GuideAbout, guideHead } from "@/components/state-pages/guide";
import { WI_GUIDE } from "@/lib/calc/states/wi/guide";

export const Route = createFileRoute("/wi_/about")({
  head: () => guideHead(WI_GUIDE, "about"),
  component: () => <GuideAbout g={WI_GUIDE} />,
});
