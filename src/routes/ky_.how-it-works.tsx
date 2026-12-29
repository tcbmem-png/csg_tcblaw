import { createFileRoute } from "@tanstack/react-router";
import { GuideHowItWorks, guideHead } from "@/components/state-pages/guide";
import { KY_GUIDE } from "@/lib/calc/states/ky/guide";

export const Route = createFileRoute("/ky_/how-it-works")({
  head: () => guideHead(KY_GUIDE, "how-it-works"),
  component: () => <GuideHowItWorks g={KY_GUIDE} />,
});
