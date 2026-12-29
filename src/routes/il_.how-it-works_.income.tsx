import { createFileRoute } from "@tanstack/react-router";
import { GuideIncome, guideHead } from "@/components/state-pages/guide";
import { IL_GUIDE } from "@/lib/calc/states/il/guide";

export const Route = createFileRoute("/il_/how-it-works_/income")({
  head: () => guideHead(IL_GUIDE, "how-it-works/income"),
  component: () => <GuideIncome g={IL_GUIDE} />,
});
