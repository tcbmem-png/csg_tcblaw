import { createFileRoute } from "@tanstack/react-router";
import { GuideIncome, guideHead } from "@/components/state-pages/guide";
import { NV_GUIDE } from "@/lib/calc/states/nv/guide";

export const Route = createFileRoute("/nv_/how-it-works_/income")({
  head: () => guideHead(NV_GUIDE, "how-it-works/income"),
  component: () => <GuideIncome g={NV_GUIDE} />,
});
