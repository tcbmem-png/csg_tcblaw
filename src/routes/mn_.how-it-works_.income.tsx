import { createFileRoute } from "@tanstack/react-router";
import { GuideIncome, guideHead } from "@/components/state-pages/guide";
import { MN_GUIDE } from "@/lib/calc/states/mn/guide";

export const Route = createFileRoute("/mn_/how-it-works_/income")({
  head: () => guideHead(MN_GUIDE, "how-it-works/income"),
  component: () => <GuideIncome g={MN_GUIDE} />,
});
