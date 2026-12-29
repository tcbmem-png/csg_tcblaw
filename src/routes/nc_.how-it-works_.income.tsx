import { createFileRoute } from "@tanstack/react-router";
import { GuideIncome, guideHead } from "@/components/state-pages/guide";
import { NC_GUIDE } from "@/lib/calc/states/nc/guide";

export const Route = createFileRoute("/nc_/how-it-works_/income")({
  head: () => guideHead(NC_GUIDE, "how-it-works/income"),
  component: () => <GuideIncome g={NC_GUIDE} />,
});
