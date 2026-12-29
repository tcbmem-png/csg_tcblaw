import { createFileRoute } from "@tanstack/react-router";
import { GuideAbout, guideHead } from "@/components/state-pages/guide";
import { NH_GUIDE } from "@/lib/calc/states/nh/guide";

export const Route = createFileRoute("/nh_/about")({
  head: () => guideHead(NH_GUIDE, "about"),
  component: () => <GuideAbout g={NH_GUIDE} />,
});
