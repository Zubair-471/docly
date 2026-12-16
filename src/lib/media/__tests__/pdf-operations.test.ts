import { describe, expect, it } from "vitest";
import { PDFDocument } from "pdf-lib";
import {
  extractPdfPages,
  mergePdfs,
  parsePageRanges,
} from "@/lib/media/pdf-operations";

async function makeTestPdfFile(pages: number, name: string): Promise<File> {
  const doc = await PDFDocument.create();
  for (let i = 0; i < pages; i += 1) {
    doc.addPage([400, 600]);
  }
  const bytes = await doc.save();
  return new File([new Uint8Array(bytes)], name, { type: "application/pdf" });
}

describe("PDF operations", () => {
  it("parses valid page ranges and rejects out-of-bounds input", () => {
    expect(parsePageRanges("1-3, 5", 6)).toEqual([0, 1, 2, 4]);
    expect(parsePageRanges("3, 1-2", 4)).toEqual([0, 1, 2]);
    expect(() => parsePageRanges("1-7", 5)).toThrow(/Invalid range/i);
    expect(() => parsePageRanges("", 5)).toThrow(/at least one page/i);
  });

  it("merges multiple PDFs and extracts page subsets with accurate page counts", async () => {
    const pdfA = await makeTestPdfFile(2, "a.pdf");
    const pdfB = await makeTestPdfFile(3, "b.pdf");

    const merged = await mergePdfs([pdfA, pdfB]);
    expect(merged.pageCount).toBe(5);
    expect(merged.blob.type).toBe("application/pdf");

    const mergedFile = new File([merged.blob], merged.filename, {
      type: "application/pdf",
    });
    const extracted = await extractPdfPages(mergedFile, "2-4");
    expect(extracted.pageCount).toBe(3);

    const loadedOut = await PDFDocument.load(
      new Uint8Array(await extracted.blob.arrayBuffer()),
    );
    expect(loadedOut.getPageCount()).toBe(3);
  });
});
