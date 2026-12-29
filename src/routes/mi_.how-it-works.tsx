import { createFileRoute } from "@tanstack/react-router";
import { GuideHowItWorks, guideHead } from "@/components/state-pages/guide";
import { MI_GUIDE } from "@/lib/calc/states/mi/guide";

export const Route = createFileRoute("/mi_/how-it-works")({
  head: () => guideHead(MI_GUIDE, "how-it-works"),
  component: () => <GuideHowItWorks g={MI_GUIDE} />,
});
