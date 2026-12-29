import { createFileRoute } from "@tanstack/react-router";
import { GuideIncome, guideHead } from "@/components/state-pages/guide";
import { RI_GUIDE } from "@/lib/calc/states/ri/guide";

export const Route = createFileRoute("/ri_/how-it-works_/income")({
  head: () => guideHead(RI_GUIDE, "how-it-works/income"),
  component: () => <GuideIncome g={RI_GUIDE} />,
});
