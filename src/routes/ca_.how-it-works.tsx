import { createFileRoute } from "@tanstack/react-router";
import { GuideHowItWorks, guideHead } from "@/components/state-pages/guide";
import { CA_GUIDE } from "@/lib/calc/states/ca/guide";

export const Route = createFileRoute("/ca_/how-it-works")({
  head: () => guideHead(CA_GUIDE, "how-it-works"),
  component: () => <GuideHowItWorks g={CA_GUIDE} />,
});
