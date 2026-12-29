import { createFileRoute } from "@tanstack/react-router";
import { GuideAbout, guideHead } from "@/components/state-pages/guide";
import { MA_GUIDE } from "@/lib/calc/states/ma/guide";

export const Route = createFileRoute("/ma_/about")({
  head: () => guideHead(MA_GUIDE, "about"),
  component: () => <GuideAbout g={MA_GUIDE} />,
});
