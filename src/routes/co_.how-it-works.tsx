import { createFileRoute } from "@tanstack/react-router";
import { GuideHowItWorks, guideHead } from "@/components/state-pages/guide";
import { CO_GUIDE } from "@/lib/calc/states/co/guide";

export const Route = createFileRoute("/co_/how-it-works")({
  head: () => guideHead(CO_GUIDE, "how-it-works"),
  component: () => <GuideHowItWorks g={CO_GUIDE} />,
});
