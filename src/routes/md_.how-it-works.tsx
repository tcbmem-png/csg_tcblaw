import { createFileRoute } from "@tanstack/react-router";
import { GuideHowItWorks, guideHead } from "@/components/state-pages/guide";
import { MD_GUIDE } from "@/lib/calc/states/md/guide";

export const Route = createFileRoute("/md_/how-it-works")({
  head: () => guideHead(MD_GUIDE, "how-it-works"),
  component: () => <GuideHowItWorks g={MD_GUIDE} />,
});
