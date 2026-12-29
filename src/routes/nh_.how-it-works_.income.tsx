import { createFileRoute } from "@tanstack/react-router";
import { GuideIncome, guideHead } from "@/components/state-pages/guide";
import { NH_GUIDE } from "@/lib/calc/states/nh/guide";

export const Route = createFileRoute("/nh_/how-it-works_/income")({
  head: () => guideHead(NH_GUIDE, "how-it-works/income"),
  component: () => <GuideIncome g={NH_GUIDE} />,
});
