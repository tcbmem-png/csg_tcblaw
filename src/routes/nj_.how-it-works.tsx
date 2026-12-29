import { createFileRoute } from "@tanstack/react-router";
import { GuideHowItWorks, guideHead } from "@/components/state-pages/guide";
import { NJ_GUIDE } from "@/lib/calc/states/nj/guide";

export const Route = createFileRoute("/nj_/how-it-works")({
  head: () => guideHead(NJ_GUIDE, "how-it-works"),
  component: () => <GuideHowItWorks g={NJ_GUIDE} />,
});
