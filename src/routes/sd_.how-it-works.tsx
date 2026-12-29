import { createFileRoute } from "@tanstack/react-router";
import { GuideHowItWorks, guideHead } from "@/components/state-pages/guide";
import { SD_GUIDE } from "@/lib/calc/states/sd/guide";

export const Route = createFileRoute("/sd_/how-it-works")({
  head: () => guideHead(SD_GUIDE, "how-it-works"),
  component: () => <GuideHowItWorks g={SD_GUIDE} />,
});
