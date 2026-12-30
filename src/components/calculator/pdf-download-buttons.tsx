import { useState } from "react";
import type { CalcInputs, CalcOutputs } from "@/lib/calc/types";
import type { CaseCaption } from "@/lib/calc/share";
import { defaultCaption } from "@/lib/calc/share";

/**
 * Dual-PDF download buttons.
 *
 * - "State-format worksheet" downloads the worksheet in the layout of Rule
 *   1240-02-04-.08(4) (October 2021), every line from 1 to 17. Rendered by
 *   src/lib/papers/tn/worksheet-pdf.ts. When the court typed in the caption is
 *   Shelby's or Davidson's Circuit Court, the state's own PDF form comes first.
 *
 * - "Annotated worksheet" downloads the branded TCB Law worksheet with
 *   rule citations and methodology appendix. Rendered by
 *   src/lib/pdf/worksheet-pdf.ts.
 *
 * Both PDFs reflect the same calculation — same CalcInputs/CalcOutputs
 * feed both renderers.
 */
function triggerDownload(bytes: Uint8Array, filename: string) {
  const blob = new Blob([bytes as BlobPart], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function safeName(caption: CaseCaption, fallback: string) {
  const base = (caption.matterName || caption.docketNumber || fallback)
    .replace(/[^A-Za-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return base || fallback;
}

export function PdfDownloadButtons({
  inputs,
  outputs,
  caption = defaultCaption(),
  className = "",
}: {
  inputs: CalcInputs;
  outputs: CalcOutputs;
  caption?: CaseCaption;
  className?: string;
}) {
  const [busy, setBusy] = useState<null | "aoc" | "annotated">(null);

  async function downloadAoc() {
    if (busy) return;
    setBusy("aoc");
    try {
      const { calculatorWorksheet } = await import("@/lib/papers/tn/worksheet-pdf");
      triggerDownload(
        await calculatorWorksheet(inputs, caption),
        `${safeName(caption, "tn-child-support-worksheet")}.pdf`,
      );
    } finally {
      setBusy(null);
    }
  }

  async function downloadAnnotated() {
    if (busy) return;
    setBusy("annotated");
    try {
      const { renderWorksheetPdf } = await import("@/lib/pdf/worksheet-pdf");
      const bytes = await renderWorksheetPdf({ inputs, outputs, caption });
      triggerDownload(
        bytes,
        `${safeName(caption, "tn-child-support-worksheet")}-annotated.pdf`,
      );
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className={`no-print ${className}`}>
      <div className="flex flex-col gap-2 sm:flex-row">
        <button
          type="button"
          onClick={downloadAoc}
          disabled={busy !== null}
          className="w-full rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-60 sm:w-auto"
        >
          {busy === "aoc" ? "Generating…" : "Download state-format worksheet"}
          <span className="ml-1 text-[11px] font-normal opacity-80">
            (numbers only)
          </span>
        </button>
        <button
          type="button"
          onClick={downloadAnnotated}
          disabled={busy !== null}
          className="w-full rounded-md border border-primary bg-background px-4 py-2 text-sm font-medium text-primary transition-colors hover:bg-primary/10 disabled:opacity-60 sm:w-auto"
        >
          {busy === "annotated"
            ? "Generating…"
            : "Download annotated worksheet"}
          <span className="ml-1 text-[11px] font-normal opacity-80">
            (full analysis)
          </span>
        </button>
      </div>
      <p className="mt-2 text-[11px] leading-snug text-muted-foreground">
        Same calculation in both. State-format follows the worksheet in Rule 1240-02-04-.08(4), line
        by line. For a Shelby court or Davidson's Circuit Court, the state's own PDF form comes first.
        Annotated adds the rule behind each number.
      </p>
    </div>
  );
}
