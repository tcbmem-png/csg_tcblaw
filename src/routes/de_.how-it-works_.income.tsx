import { createFileRoute } from "@tanstack/react-router";
import { GuideIncome, guideHead } from "@/components/state-pages/guide";
import { DE_GUIDE } from "@/lib/calc/states/de/guide";

export const Route = createFileRoute("/de_/how-it-works_/income")({
  head: () => guideHead(DE_GUIDE, "how-it-works/income"),
  component: () => <GuideIncome g={DE_GUIDE} />,
});
