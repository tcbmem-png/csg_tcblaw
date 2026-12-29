import { createFileRoute } from "@tanstack/react-router";
import { GuideIncome, guideHead } from "@/components/state-pages/guide";
import { CO_GUIDE } from "@/lib/calc/states/co/guide";

export const Route = createFileRoute("/co_/how-it-works_/income")({
  head: () => guideHead(CO_GUIDE, "how-it-works/income"),
  component: () => <GuideIncome g={CO_GUIDE} />,
});
