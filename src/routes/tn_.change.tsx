import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, FileText } from "lucide-react";
import { ChangePapers } from "@/components/papers/tn/change-papers";
import { COVERED_LIST } from "@/lib/papers/tn/counties";
import { takePapers } from "@/lib/papers/tn/handoff";
import type { Papers } from "@/lib/papers/tn/packet";

export const Route = createFileRoute("/tn_/change")({
  head: () => ({
    meta: [
      { title: "Papers to change a Tennessee child support order — TCB Law" },
      {
        name: "description",
        content:
          "Turns a Tennessee child support calculation into filled-in papers to change an order in Davidson or Rutherford County, made on your own device. Not checked by a Tennessee attorney or clerk.",
      },
      { name: "robots", content: "noindex" },
    ],
    links: [{ rel: "canonical", href: "https://childsupport.tcblaw.org/tn/change" }],
  }),
  component: Page,
});

function Page() {
  // Read after mount: the page is also built ahead of time with no calculation.
  const [papers, setPapers] = useState<Papers | null>(null);
  useEffect(() => setPapers(takePapers()), []);
  if (papers) return <ChangePapers initial={papers} />;
  return (
    <div className="mx-auto max-w-xl px-6 py-16 text-center">
      <FileText aria-hidden className="mx-auto size-10 text-primary" />
      <h1 className="mt-4 font-serif text-3xl text-ink">Papers to change an order</h1>
      <p className="mt-3 text-muted-foreground">
        They start from a calculation, and cover {COVERED_LIST} counties. No Tennessee attorney or
        court clerk has checked them.
      </p>
      <Link
        to="/tn"
        className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-md bg-primary px-6 font-medium text-primary-foreground hover:bg-primary/90"
      >
        Tennessee calculator <ArrowRight aria-hidden className="size-4" />
      </Link>
    </div>
  );
}
