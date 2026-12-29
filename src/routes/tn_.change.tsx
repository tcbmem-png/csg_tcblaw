import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, FileText } from "lucide-react";
import { ChangePapers } from "@/components/papers/tn/change-papers";
import { takePapers } from "@/lib/papers/tn/handoff";
import type { Papers } from "@/lib/papers/tn/packet";

export const Route = createFileRoute("/tn_/change")({
  head: () => ({
    meta: [
      { title: "Papers to change a Tennessee child support order — TCB Law" },
      {
        name: "description",
        content:
          "Turns a Tennessee child support calculation into the state's petition, affidavit and worksheet, filled in on your own device.",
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
      <p className="mt-3 text-muted-foreground">They start from a calculation.</p>
      <Link
        to="/tn"
        className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-md bg-primary px-6 font-medium text-primary-foreground hover:bg-primary/90"
      >
        Tennessee calculator <ArrowRight aria-hidden className="size-4" />
      </Link>
    </div>
  );
}
