import { createFileRoute } from "@tanstack/react-router";
import { GuideHowItWorks, guideHead } from "@/components/state-pages/guide";
import { MN_GUIDE } from "@/lib/calc/states/mn/guide";

export const Route = createFileRoute("/mn_/how-it-works")({
  head: () => guideHead(MN_GUIDE, "how-it-works"),
  component: () => <GuideHowItWorks g={MN_GUIDE} />,
});
