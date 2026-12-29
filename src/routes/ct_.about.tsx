import { createFileRoute } from "@tanstack/react-router";
import { GuideAbout, guideHead } from "@/components/state-pages/guide";
import { CT_GUIDE } from "@/lib/calc/states/ct/guide";

export const Route = createFileRoute("/ct_/about")({
  head: () => guideHead(CT_GUIDE, "about"),
  component: () => <GuideAbout g={CT_GUIDE} />,
});
