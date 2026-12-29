import { createFileRoute } from "@tanstack/react-router";
import { GuideIncome, guideHead } from "@/components/state-pages/guide";
import { ME_GUIDE } from "@/lib/calc/states/me/guide";

export const Route = createFileRoute("/me_/how-it-works_/income")({
  head: () => guideHead(ME_GUIDE, "how-it-works/income"),
  component: () => <GuideIncome g={ME_GUIDE} />,
});
