import { createFileRoute } from "@tanstack/react-router";
import { GuideIncome, guideHead } from "@/components/state-pages/guide";
import { ND_GUIDE } from "@/lib/calc/states/nd/guide";

export const Route = createFileRoute("/nd_/how-it-works_/income")({
  head: () => guideHead(ND_GUIDE, "how-it-works/income"),
  component: () => <GuideIncome g={ND_GUIDE} />,
});
