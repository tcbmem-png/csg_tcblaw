import { createFileRoute } from "@tanstack/react-router";
import { GuideAbout, guideHead } from "@/components/state-pages/guide";
import { TX_GUIDE } from "@/lib/calc/states/tx/guide";

export const Route = createFileRoute("/tx_/about")({
  head: () => guideHead(TX_GUIDE, "about"),
  component: () => <GuideAbout g={TX_GUIDE} />,
});
