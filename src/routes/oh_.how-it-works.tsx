import { createFileRoute } from "@tanstack/react-router";
import { GuideHowItWorks, guideHead } from "@/components/state-pages/guide";
import { OH_GUIDE } from "@/lib/calc/states/oh/guide";

export const Route = createFileRoute("/oh_/how-it-works")({
  head: () => guideHead(OH_GUIDE, "how-it-works"),
  component: () => <GuideHowItWorks g={OH_GUIDE} />,
});
