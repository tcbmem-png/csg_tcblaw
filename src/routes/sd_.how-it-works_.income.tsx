import { createFileRoute } from "@tanstack/react-router";
import { GuideIncome, guideHead } from "@/components/state-pages/guide";
import { SD_GUIDE } from "@/lib/calc/states/sd/guide";

export const Route = createFileRoute("/sd_/how-it-works_/income")({
  head: () => guideHead(SD_GUIDE, "how-it-works/income"),
  component: () => <GuideIncome g={SD_GUIDE} />,
});
