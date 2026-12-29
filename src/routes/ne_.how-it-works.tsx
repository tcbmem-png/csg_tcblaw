import { createFileRoute } from "@tanstack/react-router";
import { GuideHowItWorks, guideHead } from "@/components/state-pages/guide";
import { NE_GUIDE } from "@/lib/calc/states/ne/guide";

export const Route = createFileRoute("/ne_/how-it-works")({
  head: () => guideHead(NE_GUIDE, "how-it-works"),
  component: () => <GuideHowItWorks g={NE_GUIDE} />,
});
