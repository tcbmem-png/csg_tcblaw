import { createFileRoute } from "@tanstack/react-router";
import { GuideHowItWorks, guideHead } from "@/components/state-pages/guide";
import { HI_GUIDE } from "@/lib/calc/states/hi/guide";

export const Route = createFileRoute("/hi_/how-it-works")({
  head: () => guideHead(HI_GUIDE, "how-it-works"),
  component: () => <GuideHowItWorks g={HI_GUIDE} />,
});
