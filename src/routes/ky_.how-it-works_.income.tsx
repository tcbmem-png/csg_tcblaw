import { createFileRoute } from "@tanstack/react-router";
import { GuideIncome, guideHead } from "@/components/state-pages/guide";
import { KY_GUIDE } from "@/lib/calc/states/ky/guide";

export const Route = createFileRoute("/ky_/how-it-works_/income")({
  head: () => guideHead(KY_GUIDE, "how-it-works/income"),
  component: () => <GuideIncome g={KY_GUIDE} />,
});
