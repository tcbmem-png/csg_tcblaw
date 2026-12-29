import { createFileRoute } from "@tanstack/react-router";
import { GuideHowItWorks, guideHead } from "@/components/state-pages/guide";
import { MA_GUIDE } from "@/lib/calc/states/ma/guide";

export const Route = createFileRoute("/ma_/how-it-works")({
  head: () => guideHead(MA_GUIDE, "how-it-works"),
  component: () => <GuideHowItWorks g={MA_GUIDE} />,
});
