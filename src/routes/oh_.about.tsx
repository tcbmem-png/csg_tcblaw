import { createFileRoute } from "@tanstack/react-router";
import { GuideAbout, guideHead } from "@/components/state-pages/guide";
import { OH_GUIDE } from "@/lib/calc/states/oh/guide";

export const Route = createFileRoute("/oh_/about")({
  head: () => guideHead(OH_GUIDE, "about"),
  component: () => <GuideAbout g={OH_GUIDE} />,
});
