import { createFileRoute } from "@tanstack/react-router";
import { GuideHowItWorks, guideHead } from "@/components/state-pages/guide";
import { MT_GUIDE } from "@/lib/calc/states/mt/guide";

export const Route = createFileRoute("/mt_/how-it-works")({
  head: () => guideHead(MT_GUIDE, "how-it-works"),
  component: () => <GuideHowItWorks g={MT_GUIDE} />,
});
