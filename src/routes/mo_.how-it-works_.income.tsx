import { createFileRoute } from "@tanstack/react-router";
import { GuideIncome, guideHead } from "@/components/state-pages/guide";
import { MO_GUIDE } from "@/lib/calc/states/mo/guide";

export const Route = createFileRoute("/mo_/how-it-works_/income")({
  head: () => guideHead(MO_GUIDE, "how-it-works/income"),
  component: () => <GuideIncome g={MO_GUIDE} />,
});
