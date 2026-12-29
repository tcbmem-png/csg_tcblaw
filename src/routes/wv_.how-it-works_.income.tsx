import { createFileRoute } from "@tanstack/react-router";
import { GuideIncome, guideHead } from "@/components/state-pages/guide";
import { WV_GUIDE } from "@/lib/calc/states/wv/guide";

export const Route = createFileRoute("/wv_/how-it-works_/income")({
  head: () => guideHead(WV_GUIDE, "how-it-works/income"),
  component: () => <GuideIncome g={WV_GUIDE} />,
});
