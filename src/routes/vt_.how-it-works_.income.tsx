import { createFileRoute } from "@tanstack/react-router";
import { GuideIncome, guideHead } from "@/components/state-pages/guide";
import { VT_GUIDE } from "@/lib/calc/states/vt/guide";

export const Route = createFileRoute("/vt_/how-it-works_/income")({
  head: () => guideHead(VT_GUIDE, "how-it-works/income"),
  component: () => <GuideIncome g={VT_GUIDE} />,
});
