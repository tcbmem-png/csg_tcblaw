import { createFileRoute } from "@tanstack/react-router";
import { GuideAbout, guideHead } from "@/components/state-pages/guide";
import { CA_GUIDE } from "@/lib/calc/states/ca/guide";

export const Route = createFileRoute("/ca_/about")({
  head: () => guideHead(CA_GUIDE, "about"),
  component: () => <GuideAbout g={CA_GUIDE} />,
});
