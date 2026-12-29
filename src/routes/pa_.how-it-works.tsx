import { createFileRoute } from "@tanstack/react-router";
import { GuideHowItWorks, guideHead } from "@/components/state-pages/guide";
import { PA_GUIDE } from "@/lib/calc/states/pa/guide";

export const Route = createFileRoute("/pa_/how-it-works")({
  head: () => guideHead(PA_GUIDE, "how-it-works"),
  component: () => <GuideHowItWorks g={PA_GUIDE} />,
});
