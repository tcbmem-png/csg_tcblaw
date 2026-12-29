import { createFileRoute } from "@tanstack/react-router";
import { GuideAbout, guideHead } from "@/components/state-pages/guide";
import { WV_GUIDE } from "@/lib/calc/states/wv/guide";

export const Route = createFileRoute("/wv_/about")({
  head: () => guideHead(WV_GUIDE, "about"),
  component: () => <GuideAbout g={WV_GUIDE} />,
});
