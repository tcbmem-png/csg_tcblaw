import { createFileRoute } from "@tanstack/react-router";
import { GuideHowItWorks, guideHead } from "@/components/state-pages/guide";
import { IN_GUIDE } from "@/lib/calc/states/in/guide";

export const Route = createFileRoute("/in_/how-it-works")({
  head: () => guideHead(IN_GUIDE, "how-it-works"),
  component: () => <GuideHowItWorks g={IN_GUIDE} />,
});
