import { createFileRoute } from "@tanstack/react-router";
import { GuideIncome, guideHead } from "@/components/state-pages/guide";
import { AZ_GUIDE } from "@/lib/calc/states/az/guide";

export const Route = createFileRoute("/az_/how-it-works_/income")({
  head: () => guideHead(AZ_GUIDE, "how-it-works/income"),
  component: () => <GuideIncome g={AZ_GUIDE} />,
});
