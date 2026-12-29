import { createFileRoute } from "@tanstack/react-router";
import { GuideAbout, guideHead } from "@/components/state-pages/guide";
import { VA_GUIDE } from "@/lib/calc/states/va/guide";

export const Route = createFileRoute("/va_/about")({
  head: () => guideHead(VA_GUIDE, "about"),
  component: () => <GuideAbout g={VA_GUIDE} />,
});
