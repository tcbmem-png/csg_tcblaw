import { createFileRoute } from "@tanstack/react-router";
import { GuideAbout, guideHead } from "@/components/state-pages/guide";
import { AZ_GUIDE } from "@/lib/calc/states/az/guide";

export const Route = createFileRoute("/az_/about")({
  head: () => guideHead(AZ_GUIDE, "about"),
  component: () => <GuideAbout g={AZ_GUIDE} />,
});
