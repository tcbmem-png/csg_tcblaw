import { createFileRoute } from "@tanstack/react-router";
import { GuideHowItWorks, guideHead } from "@/components/state-pages/guide";
import { RI_GUIDE } from "@/lib/calc/states/ri/guide";

export const Route = createFileRoute("/ri_/how-it-works")({
  head: () => guideHead(RI_GUIDE, "how-it-works"),
  component: () => <GuideHowItWorks g={RI_GUIDE} />,
});
