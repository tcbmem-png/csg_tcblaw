import { createFileRoute } from "@tanstack/react-router";
import { GuideHowItWorks, guideHead } from "@/components/state-pages/guide";
import { WV_GUIDE } from "@/lib/calc/states/wv/guide";

export const Route = createFileRoute("/wv_/how-it-works")({
  head: () => guideHead(WV_GUIDE, "how-it-works"),
  component: () => <GuideHowItWorks g={WV_GUIDE} />,
});
