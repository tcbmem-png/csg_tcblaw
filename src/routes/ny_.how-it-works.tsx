import { createFileRoute } from "@tanstack/react-router";
import { GuideHowItWorks, guideHead } from "@/components/state-pages/guide";
import { NY_GUIDE } from "@/lib/calc/states/ny/guide";

export const Route = createFileRoute("/ny_/how-it-works")({
  head: () => guideHead(NY_GUIDE, "how-it-works"),
  component: () => <GuideHowItWorks g={NY_GUIDE} />,
});
