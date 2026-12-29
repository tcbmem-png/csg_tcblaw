import { createFileRoute } from "@tanstack/react-router";
import { GuideAbout, guideHead } from "@/components/state-pages/guide";
import { ID_GUIDE } from "@/lib/calc/states/id/guide";

export const Route = createFileRoute("/id_/about")({
  head: () => guideHead(ID_GUIDE, "about"),
  component: () => <GuideAbout g={ID_GUIDE} />,
});
