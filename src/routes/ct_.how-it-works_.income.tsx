import { createFileRoute } from "@tanstack/react-router";
import { GuideIncome, guideHead } from "@/components/state-pages/guide";
import { CT_GUIDE } from "@/lib/calc/states/ct/guide";

export const Route = createFileRoute("/ct_/how-it-works_/income")({
  head: () => guideHead(CT_GUIDE, "how-it-works/income"),
  component: () => <GuideIncome g={CT_GUIDE} />,
});
