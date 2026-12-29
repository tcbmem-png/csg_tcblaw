import { createFileRoute } from "@tanstack/react-router";
import { GuideHowItWorks, guideHead } from "@/components/state-pages/guide";
import { DE_GUIDE } from "@/lib/calc/states/de/guide";

export const Route = createFileRoute("/de_/how-it-works")({
  head: () => guideHead(DE_GUIDE, "how-it-works"),
  component: () => <GuideHowItWorks g={DE_GUIDE} />,
});
