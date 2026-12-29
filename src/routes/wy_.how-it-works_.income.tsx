import { createFileRoute } from "@tanstack/react-router";
import { GuideIncome, guideHead } from "@/components/state-pages/guide";
import { WY_GUIDE } from "@/lib/calc/states/wy/guide";

export const Route = createFileRoute("/wy_/how-it-works_/income")({
  head: () => guideHead(WY_GUIDE, "how-it-works/income"),
  component: () => <GuideIncome g={WY_GUIDE} />,
});
