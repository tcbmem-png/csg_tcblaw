import { createFileRoute } from "@tanstack/react-router";
import { GuideAbout, guideHead } from "@/components/state-pages/guide";
import { PA_GUIDE } from "@/lib/calc/states/pa/guide";

export const Route = createFileRoute("/pa_/about")({
  head: () => guideHead(PA_GUIDE, "about"),
  component: () => <GuideAbout g={PA_GUIDE} />,
});
