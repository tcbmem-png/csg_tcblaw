import { createFileRoute } from "@tanstack/react-router";
import { GuideIncome, guideHead } from "@/components/state-pages/guide";
import { HI_GUIDE } from "@/lib/calc/states/hi/guide";

export const Route = createFileRoute("/hi_/how-it-works_/income")({
  head: () => guideHead(HI_GUIDE, "how-it-works/income"),
  component: () => <GuideIncome g={HI_GUIDE} />,
});
