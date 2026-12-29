import { createFileRoute } from "@tanstack/react-router";
import { GuideIncome, guideHead } from "@/components/state-pages/guide";
import { MD_GUIDE } from "@/lib/calc/states/md/guide";

export const Route = createFileRoute("/md_/how-it-works_/income")({
  head: () => guideHead(MD_GUIDE, "how-it-works/income"),
  component: () => <GuideIncome g={MD_GUIDE} />,
});
