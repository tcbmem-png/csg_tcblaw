import { createFileRoute } from "@tanstack/react-router";
import { GuideHowItWorks, guideHead } from "@/components/state-pages/guide";
import { NM_GUIDE } from "@/lib/calc/states/nm/guide";

export const Route = createFileRoute("/nm_/how-it-works")({
  head: () => guideHead(NM_GUIDE, "how-it-works"),
  component: () => <GuideHowItWorks g={NM_GUIDE} />,
});
