import { createFileRoute } from "@tanstack/react-router";
import { GuideAbout, guideHead } from "@/components/state-pages/guide";
import { VT_GUIDE } from "@/lib/calc/states/vt/guide";

export const Route = createFileRoute("/vt_/about")({
  head: () => guideHead(VT_GUIDE, "about"),
  component: () => <GuideAbout g={VT_GUIDE} />,
});
