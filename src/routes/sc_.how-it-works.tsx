import { createFileRoute } from "@tanstack/react-router";
import { GuideHowItWorks, guideHead } from "@/components/state-pages/guide";
import { SC_GUIDE } from "@/lib/calc/states/sc/guide";

export const Route = createFileRoute("/sc_/how-it-works")({
  head: () => guideHead(SC_GUIDE, "how-it-works"),
  component: () => <GuideHowItWorks g={SC_GUIDE} />,
});
