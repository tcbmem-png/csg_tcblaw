import { createFileRoute } from "@tanstack/react-router";
import { GuideHowItWorks, guideHead } from "@/components/state-pages/guide";
import { ND_GUIDE } from "@/lib/calc/states/nd/guide";

export const Route = createFileRoute("/nd_/how-it-works")({
  head: () => guideHead(ND_GUIDE, "how-it-works"),
  component: () => <GuideHowItWorks g={ND_GUIDE} />,
});
