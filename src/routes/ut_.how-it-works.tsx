import { createFileRoute } from "@tanstack/react-router";
import { GuideHowItWorks, guideHead } from "@/components/state-pages/guide";
import { UT_GUIDE } from "@/lib/calc/states/ut/guide";

export const Route = createFileRoute("/ut_/how-it-works")({
  head: () => guideHead(UT_GUIDE, "how-it-works"),
  component: () => <GuideHowItWorks g={UT_GUIDE} />,
});
