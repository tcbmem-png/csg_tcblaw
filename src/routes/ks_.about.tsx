import { createFileRoute } from "@tanstack/react-router";
import { GuideAbout, guideHead } from "@/components/state-pages/guide";
import { KS_GUIDE } from "@/lib/calc/states/ks/guide";

export const Route = createFileRoute("/ks_/about")({
  head: () => guideHead(KS_GUIDE, "about"),
  component: () => <GuideAbout g={KS_GUIDE} />,
});
