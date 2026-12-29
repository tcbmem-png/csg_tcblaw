import { createFileRoute } from "@tanstack/react-router";
import { GuideAbout, guideHead } from "@/components/state-pages/guide";
import { UT_GUIDE } from "@/lib/calc/states/ut/guide";

export const Route = createFileRoute("/ut_/about")({
  head: () => guideHead(UT_GUIDE, "about"),
  component: () => <GuideAbout g={UT_GUIDE} />,
});
