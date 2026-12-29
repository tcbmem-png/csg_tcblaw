import { createFileRoute } from "@tanstack/react-router";
import { GuideAbout, guideHead } from "@/components/state-pages/guide";
import { IL_GUIDE } from "@/lib/calc/states/il/guide";

export const Route = createFileRoute("/il_/about")({
  head: () => guideHead(IL_GUIDE, "about"),
  component: () => <GuideAbout g={IL_GUIDE} />,
});
