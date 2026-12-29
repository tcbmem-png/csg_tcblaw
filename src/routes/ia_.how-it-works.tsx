import { createFileRoute } from "@tanstack/react-router";
import { GuideHowItWorks, guideHead } from "@/components/state-pages/guide";
import { IA_GUIDE } from "@/lib/calc/states/ia/guide";

export const Route = createFileRoute("/ia_/how-it-works")({
  head: () => guideHead(IA_GUIDE, "how-it-works"),
  component: () => <GuideHowItWorks g={IA_GUIDE} />,
});
