import { createFileRoute } from "@tanstack/react-router";
import { GuideIncome, guideHead } from "@/components/state-pages/guide";
import { SC_GUIDE } from "@/lib/calc/states/sc/guide";

export const Route = createFileRoute("/sc_/how-it-works_/income")({
  head: () => guideHead(SC_GUIDE, "how-it-works/income"),
  component: () => <GuideIncome g={SC_GUIDE} />,
});
