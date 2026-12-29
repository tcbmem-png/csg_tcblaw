import { createFileRoute } from "@tanstack/react-router";
import { GuideAbout, guideHead } from "@/components/state-pages/guide";
import { NY_GUIDE } from "@/lib/calc/states/ny/guide";

export const Route = createFileRoute("/ny_/about")({
  head: () => guideHead(NY_GUIDE, "about"),
  component: () => <GuideAbout g={NY_GUIDE} />,
});
