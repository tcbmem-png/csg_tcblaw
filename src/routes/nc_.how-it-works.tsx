import { createFileRoute } from "@tanstack/react-router";
import { GuideHowItWorks, guideHead } from "@/components/state-pages/guide";
import { NC_GUIDE } from "@/lib/calc/states/nc/guide";

export const Route = createFileRoute("/nc_/how-it-works")({
  head: () => guideHead(NC_GUIDE, "how-it-works"),
  component: () => <GuideHowItWorks g={NC_GUIDE} />,
});
