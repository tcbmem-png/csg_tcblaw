import { createFileRoute } from "@tanstack/react-router";
import { GuideIncome, guideHead } from "@/components/state-pages/guide";
import { TX_GUIDE } from "@/lib/calc/states/tx/guide";

export const Route = createFileRoute("/tx_/how-it-works_/income")({
  head: () => guideHead(TX_GUIDE, "how-it-works/income"),
  component: () => <GuideIncome g={TX_GUIDE} />,
});
