import { createFileRoute } from "@tanstack/react-router";
import { GuideIncome, guideHead } from "@/components/state-pages/guide";
import { MI_GUIDE } from "@/lib/calc/states/mi/guide";

export const Route = createFileRoute("/mi_/how-it-works_/income")({
  head: () => guideHead(MI_GUIDE, "how-it-works/income"),
  component: () => <GuideIncome g={MI_GUIDE} />,
});
