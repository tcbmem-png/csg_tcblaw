import { createFileRoute } from "@tanstack/react-router";
import { GuideIncome, guideHead } from "@/components/state-pages/guide";
import { ID_GUIDE } from "@/lib/calc/states/id/guide";

export const Route = createFileRoute("/id_/how-it-works_/income")({
  head: () => guideHead(ID_GUIDE, "how-it-works/income"),
  component: () => <GuideIncome g={ID_GUIDE} />,
});
