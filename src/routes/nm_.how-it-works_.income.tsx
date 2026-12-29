import { createFileRoute } from "@tanstack/react-router";
import { GuideIncome, guideHead } from "@/components/state-pages/guide";
import { NM_GUIDE } from "@/lib/calc/states/nm/guide";

export const Route = createFileRoute("/nm_/how-it-works_/income")({
  head: () => guideHead(NM_GUIDE, "how-it-works/income"),
  component: () => <GuideIncome g={NM_GUIDE} />,
});
