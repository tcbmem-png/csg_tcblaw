import { createFileRoute } from "@tanstack/react-router";
import { GuideIncome, guideHead } from "@/components/state-pages/guide";
import { WI_GUIDE } from "@/lib/calc/states/wi/guide";

export const Route = createFileRoute("/wi_/how-it-works_/income")({
  head: () => guideHead(WI_GUIDE, "how-it-works/income"),
  component: () => <GuideIncome g={WI_GUIDE} />,
});
