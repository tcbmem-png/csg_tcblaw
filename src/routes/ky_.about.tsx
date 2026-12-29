import { createFileRoute } from "@tanstack/react-router";
import { GuideAbout, guideHead } from "@/components/state-pages/guide";
import { KY_GUIDE } from "@/lib/calc/states/ky/guide";

export const Route = createFileRoute("/ky_/about")({
  head: () => guideHead(KY_GUIDE, "about"),
  component: () => <GuideAbout g={KY_GUIDE} />,
});
