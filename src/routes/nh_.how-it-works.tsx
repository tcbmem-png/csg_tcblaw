import { createFileRoute } from "@tanstack/react-router";
import { GuideHowItWorks, guideHead } from "@/components/state-pages/guide";
import { NH_GUIDE } from "@/lib/calc/states/nh/guide";

export const Route = createFileRoute("/nh_/how-it-works")({
  head: () => guideHead(NH_GUIDE, "how-it-works"),
  component: () => <GuideHowItWorks g={NH_GUIDE} />,
});
