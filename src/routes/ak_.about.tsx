import { createFileRoute } from "@tanstack/react-router";
import { GuideAbout, guideHead } from "@/components/state-pages/guide";
import { AK_GUIDE } from "@/lib/calc/states/ak/guide";

export const Route = createFileRoute("/ak_/about")({
  head: () => guideHead(AK_GUIDE, "about"),
  component: () => <GuideAbout g={AK_GUIDE} />,
});
