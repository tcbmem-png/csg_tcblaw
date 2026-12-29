import { createFileRoute } from "@tanstack/react-router";
import { GuideHowItWorks, guideHead } from "@/components/state-pages/guide";
import { AK_GUIDE } from "@/lib/calc/states/ak/guide";

export const Route = createFileRoute("/ak_/how-it-works")({
  head: () => guideHead(AK_GUIDE, "how-it-works"),
  component: () => <GuideHowItWorks g={AK_GUIDE} />,
});
