import { createFileRoute } from "@tanstack/react-router";
import { GuideHowItWorks, guideHead } from "@/components/state-pages/guide";
import { CT_GUIDE } from "@/lib/calc/states/ct/guide";

export const Route = createFileRoute("/ct_/how-it-works")({
  head: () => guideHead(CT_GUIDE, "how-it-works"),
  component: () => <GuideHowItWorks g={CT_GUIDE} />,
});
