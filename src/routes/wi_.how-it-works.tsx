import { createFileRoute } from "@tanstack/react-router";
import { GuideHowItWorks, guideHead } from "@/components/state-pages/guide";
import { WI_GUIDE } from "@/lib/calc/states/wi/guide";

export const Route = createFileRoute("/wi_/how-it-works")({
  head: () => guideHead(WI_GUIDE, "how-it-works"),
  component: () => <GuideHowItWorks g={WI_GUIDE} />,
});
