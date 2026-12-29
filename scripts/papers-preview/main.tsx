import { useState } from "react";
import { createRoot } from "react-dom/client";
import { ChangePapers } from "../../src/components/papers/tn/change-papers";
import { blankPapers } from "../../src/lib/papers/tn/packet";
import { samplePapers } from "../../src/lib/papers/tn/sample";
import "../../src/styles.css";

/** The page it is shown in only saves files through its own call. */
type Downloads = { save(f: { filename: string; data: Blob }): Promise<unknown> };
const host = (window as { claude?: { use(n: string): Promise<Downloads | null> } }).claude;
const ready = host?.use("downloads");
const save = ready
  ? async (bytes: Uint8Array, filename: string) => {
      const d = await ready;
      if (!d) throw new Error("This view cannot save files.");
      await d.save({ filename, data: new Blob([bytes as BlobPart], { type: "application/pdf" }) });
    }
  : undefined;

function Preview() {
  const [blank, setBlank] = useState(false);
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2 bg-ink px-5 py-2 text-sm text-background">
        <span>Preview. Made-up family. Not checked by an attorney.</span>
        <button type="button" className="min-h-9 underline" onClick={() => setBlank(!blank)}>
          {blank ? "Fill in the made-up family" : "Start blank"}
        </button>
      </div>
      <ChangePapers
        save={save}
        key={String(blank)}
        initial={blank ? blankPapers(samplePapers().calc) : samplePapers()}
      />
    </>
  );
}

createRoot(document.getElementById("root")!).render(<Preview />);
