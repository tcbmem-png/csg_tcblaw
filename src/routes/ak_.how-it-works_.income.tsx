import { createFileRoute } from "@tanstack/react-router";
import { GuideIncome, guideHead } from "@/components/state-pages/guide";
import { AK_GUIDE } from "@/lib/calc/states/ak/guide";

export const Route = createFileRoute("/ak_/how-it-works_/income")({
  head: () => guideHead(AK_GUIDE, "how-it-works/income"),
  component: () => <GuideIncome g={AK_GUIDE} />,
});
