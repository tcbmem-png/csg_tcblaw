import { createFileRoute } from "@tanstack/react-router";
import { GuideAbout, guideHead } from "@/components/state-pages/guide";
import { DE_GUIDE } from "@/lib/calc/states/de/guide";

export const Route = createFileRoute("/de_/about")({
  head: () => guideHead(DE_GUIDE, "about"),
  component: () => <GuideAbout g={DE_GUIDE} />,
});
