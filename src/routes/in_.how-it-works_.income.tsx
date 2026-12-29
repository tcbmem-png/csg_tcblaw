import { createFileRoute } from "@tanstack/react-router";
import { GuideIncome, guideHead } from "@/components/state-pages/guide";
import { IN_GUIDE } from "@/lib/calc/states/in/guide";

export const Route = createFileRoute("/in_/how-it-works_/income")({
  head: () => guideHead(IN_GUIDE, "how-it-works/income"),
  component: () => <GuideIncome g={IN_GUIDE} />,
});
