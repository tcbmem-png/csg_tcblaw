import { createFileRoute } from "@tanstack/react-router";
import { GuideIncome, guideHead } from "@/components/state-pages/guide";
import { CA_GUIDE } from "@/lib/calc/states/ca/guide";

export const Route = createFileRoute("/ca_/how-it-works_/income")({
  head: () => guideHead(CA_GUIDE, "how-it-works/income"),
  component: () => <GuideIncome g={CA_GUIDE} />,
});
