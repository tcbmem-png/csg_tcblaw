import { createFileRoute } from "@tanstack/react-router";
import { GuideHowItWorks, guideHead } from "@/components/state-pages/guide";
import { AZ_GUIDE } from "@/lib/calc/states/az/guide";

export const Route = createFileRoute("/az_/how-it-works")({
  head: () => guideHead(AZ_GUIDE, "how-it-works"),
  component: () => <GuideHowItWorks g={AZ_GUIDE} />,
});
