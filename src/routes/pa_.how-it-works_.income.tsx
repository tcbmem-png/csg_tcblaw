import { createFileRoute } from "@tanstack/react-router";
import { GuideIncome, guideHead } from "@/components/state-pages/guide";
import { PA_GUIDE } from "@/lib/calc/states/pa/guide";

export const Route = createFileRoute("/pa_/how-it-works_/income")({
  head: () => guideHead(PA_GUIDE, "how-it-works/income"),
  component: () => <GuideIncome g={PA_GUIDE} />,
});
