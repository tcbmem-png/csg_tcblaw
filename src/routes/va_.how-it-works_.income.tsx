import { createFileRoute } from "@tanstack/react-router";
import { GuideIncome, guideHead } from "@/components/state-pages/guide";
import { VA_GUIDE } from "@/lib/calc/states/va/guide";

export const Route = createFileRoute("/va_/how-it-works_/income")({
  head: () => guideHead(VA_GUIDE, "how-it-works/income"),
  component: () => <GuideIncome g={VA_GUIDE} />,
});
