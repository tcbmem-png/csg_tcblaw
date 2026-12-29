import { createFileRoute } from "@tanstack/react-router";
import { GuideAbout, guideHead } from "@/components/state-pages/guide";
import { OK_GUIDE } from "@/lib/calc/states/ok/guide";

export const Route = createFileRoute("/ok_/about")({
  head: () => guideHead(OK_GUIDE, "about"),
  component: () => <GuideAbout g={OK_GUIDE} />,
});
