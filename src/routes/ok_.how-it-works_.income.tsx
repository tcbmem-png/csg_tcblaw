import { createFileRoute } from "@tanstack/react-router";
import { GuideIncome, guideHead } from "@/components/state-pages/guide";
import { OK_GUIDE } from "@/lib/calc/states/ok/guide";

export const Route = createFileRoute("/ok_/how-it-works_/income")({
  head: () => guideHead(OK_GUIDE, "how-it-works/income"),
  component: () => <GuideIncome g={OK_GUIDE} />,
});
