import { createFileRoute } from "@tanstack/react-router";
import { GuideIncome, guideHead } from "@/components/state-pages/guide";
import { NY_GUIDE } from "@/lib/calc/states/ny/guide";

export const Route = createFileRoute("/ny_/how-it-works_/income")({
  head: () => guideHead(NY_GUIDE, "how-it-works/income"),
  component: () => <GuideIncome g={NY_GUIDE} />,
});
