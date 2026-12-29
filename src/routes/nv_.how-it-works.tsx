import { createFileRoute } from "@tanstack/react-router";
import { GuideHowItWorks, guideHead } from "@/components/state-pages/guide";
import { NV_GUIDE } from "@/lib/calc/states/nv/guide";

export const Route = createFileRoute("/nv_/how-it-works")({
  head: () => guideHead(NV_GUIDE, "how-it-works"),
  component: () => <GuideHowItWorks g={NV_GUIDE} />,
});
