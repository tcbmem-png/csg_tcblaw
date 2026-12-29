import { createFileRoute } from "@tanstack/react-router";
import { GuideAbout, guideHead } from "@/components/state-pages/guide";
import { NV_GUIDE } from "@/lib/calc/states/nv/guide";

export const Route = createFileRoute("/nv_/about")({
  head: () => guideHead(NV_GUIDE, "about"),
  component: () => <GuideAbout g={NV_GUIDE} />,
});
