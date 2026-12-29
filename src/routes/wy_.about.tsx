import { createFileRoute } from "@tanstack/react-router";
import { GuideAbout, guideHead } from "@/components/state-pages/guide";
import { WY_GUIDE } from "@/lib/calc/states/wy/guide";

export const Route = createFileRoute("/wy_/about")({
  head: () => guideHead(WY_GUIDE, "about"),
  component: () => <GuideAbout g={WY_GUIDE} />,
});
