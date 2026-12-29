import { inflateSync } from "node:zlib";
import { PDFDocument, PDFName, PDFRawStream, PDFArray } from "pdf-lib";

/** Every word drawn, page by page. pdf-lib writes text as hex strings. */
export async function pages(bytes: Uint8Array): Promise<string[]> {
  const doc = await PDFDocument.load(bytes);
  return doc.getPages().map((pg) => {
    const c = pg.node.get(PDFName.of("Contents"));
    const refs = c instanceof PDFArray ? c.asArray() : [c!];
    const raw = refs
      .map((r) => doc.context.lookup(r) as PDFRawStream)
      .map((s) => {
        const b = Buffer.from(s.getContents());
        try {
          return inflateSync(b).toString("latin1");
        } catch {
          return b.toString("latin1");
        }
      })
      .join("\n");
    return [...raw.matchAll(/<([0-9A-Fa-f]+)> Tj/g)]
      .map((m) => Buffer.from(m[1], "hex").toString("latin1"))
      .join("")
      .replace(/\s+/g, " ");
  });
}
export const text = async (b: Uint8Array) => (await pages(b)).join(" ");
