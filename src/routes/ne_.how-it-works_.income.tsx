import { createFileRoute } from "@tanstack/react-router";
import { GuideIncome, guideHead } from "@/components/state-pages/guide";
import { NE_GUIDE } from "@/lib/calc/states/ne/guide";

export const Route = createFileRoute("/ne_/how-it-works_/income")({
  head: () => guideHead(NE_GUIDE, "how-it-works/income"),
  component: () => <GuideIncome g={NE_GUIDE} />,
});
