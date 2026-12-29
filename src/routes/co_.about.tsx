import { createFileRoute } from "@tanstack/react-router";
import { GuideAbout, guideHead } from "@/components/state-pages/guide";
import { CO_GUIDE } from "@/lib/calc/states/co/guide";

export const Route = createFileRoute("/co_/about")({
  head: () => guideHead(CO_GUIDE, "about"),
  component: () => <GuideAbout g={CO_GUIDE} />,
});
