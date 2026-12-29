import { createFileRoute } from "@tanstack/react-router";
import { GuideIncome, guideHead } from "@/components/state-pages/guide";
import { NJ_GUIDE } from "@/lib/calc/states/nj/guide";

export const Route = createFileRoute("/nj_/how-it-works_/income")({
  head: () => guideHead(NJ_GUIDE, "how-it-works/income"),
  component: () => <GuideIncome g={NJ_GUIDE} />,
});
