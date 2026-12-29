import { createFileRoute } from "@tanstack/react-router";
import { GuideHowItWorks, guideHead } from "@/components/state-pages/guide";
import { OK_GUIDE } from "@/lib/calc/states/ok/guide";

export const Route = createFileRoute("/ok_/how-it-works")({
  head: () => guideHead(OK_GUIDE, "how-it-works"),
  component: () => <GuideHowItWorks g={OK_GUIDE} />,
});
