import { createFileRoute } from "@tanstack/react-router";
import { GuideHowItWorks, guideHead } from "@/components/state-pages/guide";
import { ID_GUIDE } from "@/lib/calc/states/id/guide";

export const Route = createFileRoute("/id_/how-it-works")({
  head: () => guideHead(ID_GUIDE, "how-it-works"),
  component: () => <GuideHowItWorks g={ID_GUIDE} />,
});
