import { createFileRoute } from "@tanstack/react-router";
import { GuideAbout, guideHead } from "@/components/state-pages/guide";
import { ME_GUIDE } from "@/lib/calc/states/me/guide";

export const Route = createFileRoute("/me_/about")({
  head: () => guideHead(ME_GUIDE, "about"),
  component: () => <GuideAbout g={ME_GUIDE} />,
});
