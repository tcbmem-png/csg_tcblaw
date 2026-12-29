import { createFileRoute } from "@tanstack/react-router";
import { GuideHowItWorks, guideHead } from "@/components/state-pages/guide";
import { IL_GUIDE } from "@/lib/calc/states/il/guide";

export const Route = createFileRoute("/il_/how-it-works")({
  head: () => guideHead(IL_GUIDE, "how-it-works"),
  component: () => <GuideHowItWorks g={IL_GUIDE} />,
});
