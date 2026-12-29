import { createFileRoute } from "@tanstack/react-router";
import { GuideIncome, guideHead } from "@/components/state-pages/guide";
import { OH_GUIDE } from "@/lib/calc/states/oh/guide";

export const Route = createFileRoute("/oh_/how-it-works_/income")({
  head: () => guideHead(OH_GUIDE, "how-it-works/income"),
  component: () => <GuideIncome g={OH_GUIDE} />,
});
