import { createFileRoute } from "@tanstack/react-router";
import { GuideIncome, guideHead } from "@/components/state-pages/guide";
import { KS_GUIDE } from "@/lib/calc/states/ks/guide";

export const Route = createFileRoute("/ks_/how-it-works_/income")({
  head: () => guideHead(KS_GUIDE, "how-it-works/income"),
  component: () => <GuideIncome g={KS_GUIDE} />,
});
