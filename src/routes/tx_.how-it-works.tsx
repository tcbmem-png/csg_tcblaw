import { createFileRoute } from "@tanstack/react-router";
import { GuideHowItWorks, guideHead } from "@/components/state-pages/guide";
import { TX_GUIDE } from "@/lib/calc/states/tx/guide";

export const Route = createFileRoute("/tx_/how-it-works")({
  head: () => guideHead(TX_GUIDE, "how-it-works"),
  component: () => <GuideHowItWorks g={TX_GUIDE} />,
});
