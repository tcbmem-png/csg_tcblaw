import { createFileRoute } from "@tanstack/react-router";
import { GuideHowItWorks, guideHead } from "@/components/state-pages/guide";
import { VA_GUIDE } from "@/lib/calc/states/va/guide";

export const Route = createFileRoute("/va_/how-it-works")({
  head: () => guideHead(VA_GUIDE, "how-it-works"),
  component: () => <GuideHowItWorks g={VA_GUIDE} />,
});
