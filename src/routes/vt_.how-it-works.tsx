import { createFileRoute } from "@tanstack/react-router";
import { GuideHowItWorks, guideHead } from "@/components/state-pages/guide";
import { VT_GUIDE } from "@/lib/calc/states/vt/guide";

export const Route = createFileRoute("/vt_/how-it-works")({
  head: () => guideHead(VT_GUIDE, "how-it-works"),
  component: () => <GuideHowItWorks g={VT_GUIDE} />,
});
