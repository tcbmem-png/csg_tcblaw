import { createFileRoute } from "@tanstack/react-router";
import { GuideIncome, guideHead } from "@/components/state-pages/guide";
import { MT_GUIDE } from "@/lib/calc/states/mt/guide";

export const Route = createFileRoute("/mt_/how-it-works_/income")({
  head: () => guideHead(MT_GUIDE, "how-it-works/income"),
  component: () => <GuideIncome g={MT_GUIDE} />,
});
