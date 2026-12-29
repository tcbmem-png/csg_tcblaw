import { createFileRoute } from "@tanstack/react-router";
import { GuideIncome, guideHead } from "@/components/state-pages/guide";
import { MA_GUIDE } from "@/lib/calc/states/ma/guide";

export const Route = createFileRoute("/ma_/how-it-works_/income")({
  head: () => guideHead(MA_GUIDE, "how-it-works/income"),
  component: () => <GuideIncome g={MA_GUIDE} />,
});
