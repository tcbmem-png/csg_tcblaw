import { createFileRoute } from "@tanstack/react-router";
import { GuideHowItWorks, guideHead } from "@/components/state-pages/guide";
import { OR_GUIDE } from "@/lib/calc/states/or/guide";

export const Route = createFileRoute("/or_/how-it-works")({
  head: () => guideHead(OR_GUIDE, "how-it-works"),
  component: () => <GuideHowItWorks g={OR_GUIDE} />,
});
