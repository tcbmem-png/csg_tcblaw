import { createFileRoute } from "@tanstack/react-router";
import { GuideHowItWorks, guideHead } from "@/components/state-pages/guide";
import { ME_GUIDE } from "@/lib/calc/states/me/guide";

export const Route = createFileRoute("/me_/how-it-works")({
  head: () => guideHead(ME_GUIDE, "how-it-works"),
  component: () => <GuideHowItWorks g={ME_GUIDE} />,
});
