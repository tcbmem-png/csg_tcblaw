import { createFileRoute } from "@tanstack/react-router";
import { GuideHowItWorks, guideHead } from "@/components/state-pages/guide";
import { KS_GUIDE } from "@/lib/calc/states/ks/guide";

export const Route = createFileRoute("/ks_/how-it-works")({
  head: () => guideHead(KS_GUIDE, "how-it-works"),
  component: () => <GuideHowItWorks g={KS_GUIDE} />,
});
