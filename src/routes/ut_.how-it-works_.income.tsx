import { createFileRoute } from "@tanstack/react-router";
import { GuideIncome, guideHead } from "@/components/state-pages/guide";
import { UT_GUIDE } from "@/lib/calc/states/ut/guide";

export const Route = createFileRoute("/ut_/how-it-works_/income")({
  head: () => guideHead(UT_GUIDE, "how-it-works/income"),
  component: () => <GuideIncome g={UT_GUIDE} />,
});
