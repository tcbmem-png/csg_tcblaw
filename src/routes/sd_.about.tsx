import { createFileRoute } from "@tanstack/react-router";
import { GuideAbout, guideHead } from "@/components/state-pages/guide";
import { SD_GUIDE } from "@/lib/calc/states/sd/guide";

export const Route = createFileRoute("/sd_/about")({
  head: () => guideHead(SD_GUIDE, "about"),
  component: () => <GuideAbout g={SD_GUIDE} />,
});
