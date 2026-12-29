import { createFileRoute } from "@tanstack/react-router";
import { GuideHowItWorks, guideHead } from "@/components/state-pages/guide";
import { WY_GUIDE } from "@/lib/calc/states/wy/guide";

export const Route = createFileRoute("/wy_/how-it-works")({
  head: () => guideHead(WY_GUIDE, "how-it-works"),
  component: () => <GuideHowItWorks g={WY_GUIDE} />,
});
