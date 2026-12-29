import { createFileRoute } from "@tanstack/react-router";
import { GuideAbout, guideHead } from "@/components/state-pages/guide";
import { MO_GUIDE } from "@/lib/calc/states/mo/guide";

export const Route = createFileRoute("/mo_/about")({
  head: () => guideHead(MO_GUIDE, "about"),
  component: () => <GuideAbout g={MO_GUIDE} />,
});
