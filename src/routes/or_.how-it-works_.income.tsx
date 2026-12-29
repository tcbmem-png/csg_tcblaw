import { createFileRoute } from "@tanstack/react-router";
import { GuideIncome, guideHead } from "@/components/state-pages/guide";
import { OR_GUIDE } from "@/lib/calc/states/or/guide";

export const Route = createFileRoute("/or_/how-it-works_/income")({
  head: () => guideHead(OR_GUIDE, "how-it-works/income"),
  component: () => <GuideIncome g={OR_GUIDE} />,
});
