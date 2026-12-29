import { createFileRoute } from "@tanstack/react-router";
import { GuideIncome, guideHead } from "@/components/state-pages/guide";
import { IA_GUIDE } from "@/lib/calc/states/ia/guide";

export const Route = createFileRoute("/ia_/how-it-works_/income")({
  head: () => guideHead(IA_GUIDE, "how-it-works/income"),
  component: () => <GuideIncome g={IA_GUIDE} />,
});
