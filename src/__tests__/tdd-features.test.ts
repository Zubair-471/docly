import { describe, expect, it } from "vitest";
import { PDFDocument } from "pdf-lib";
import {
  parsePageRanges,
  reorderAndRotatePdfPages,
} from "@/lib/media/pdf-operations";
import { parseRichHtmlBlocks } from "@/lib/media/rich-html-pdf";
import { calculateSalaryIncrementImpact } from "@/lib/calculators/pk-tax";

async function makeNumberedPdf(pages: number): Promise<File> {
  const doc = await PDFDocument.create();
  for (let i = 0; i < pages; i += 1) {
    const p = doc.addPage([400, 500]);
    p.drawText(`P${i + 1}`, { x: 40, y: 420, size: 18 });
  }
  const bytes = await doc.save();
  return new File([new Uint8Array(bytes)], "ordered.pdf", {
    type: "application/pdf",
  });
}

describe("TDD Spec 1: PDF odd/even extraction & page reorder/rotate", () => {
  it("parses odd and even keywords cleanly across arbitrary page counts", () => {
    expect(parsePageRanges("odd", 5)).toEqual([0, 2, 4]);
    expect(parsePageRanges("even", 5)).toEqual([1, 3]);
    expect(parsePageRanges("odd, 2", 4)).toEqual([0, 1, 2]);
    expect(() => parsePageRanges("even", 1)).toThrow(/no matching pages/i);
  });

  it("reorders, drops, and rotates individual PDF pages atomically", async () => {
    const src = await makeNumberedPdf(4);
    const out = await reorderAndRotatePdfPages(src, [
      { pageNumber: 3, rotateDeg: 90 },
      { pageNumber: 1, rotateDeg: 180 },
    ]);

    expect(out.pageCount).toBe(2);
    expect(out.filename).toBe("ordered-reordered-fixmydocs.pdf");

    const parsed = await PDFDocument.load(await out.blob.arrayBuffer());
    expect(parsed.getPageCount()).toBe(2);
    expect(parsed.getPage(0).getRotation().angle).toBe(90);
    expect(parsed.getPage(1).getRotation().angle).toBe(180);

    await expect(
      reorderAndRotatePdfPages(src, [{ pageNumber: 9 }]),
    ).rejects.toThrow(/out of bounds/i);
    await expect(reorderAndRotatePdfPages(src, [])).rejects.toThrow(
      /at least one page/i,
    );
  });
});

describe("TDD Spec 2: Safe rich HTML block parser for Word -> PDF", () => {
  it("extracts headings, inline bold/italic runs, lists, and tables while ignoring script/style", () => {
    const html = `
      <style>.secret{color:red}</style>
      <script>alert("xss")</script>
      <h1>Quarterly Report</h1>
      <p>Summary with <strong>bold metric</strong> and <em>italic note</em>.</p>
      <ul><li>Alpha item</li><li>Beta item</li></ul>
      <table><tr><th>Name</th><th>Fee</th></tr><tr><td>Form</td><td>500</td></tr></table>
    `;

    const blocks = parseRichHtmlBlocks(html);
    expect(blocks.some((b) => JSON.stringify(b).includes("alert"))).toBe(false);
    expect(blocks.some((b) => JSON.stringify(b).includes("secret"))).toBe(false);

    expect(blocks[0]).toMatchObject({ kind: "heading", level: 1 });
    expect(blocks[1]).toMatchObject({ kind: "paragraph" });
    if (blocks[1]?.kind === "paragraph") {
      expect(blocks[1].runs.some((r) => r.text === "bold" && r.bold)).toBe(true);
      expect(blocks[1].runs.some((r) => r.text === "italic" && r.italic)).toBe(
        true,
      );
    }
    expect(blocks[2]).toMatchObject({ kind: "list", ordered: false });
    expect(blocks[3]).toMatchObject({ kind: "table" });
  });
});

describe("TDD Spec 3: Salary increment net-take-home analyzer", () => {
  it("calculates exact raise tax drag and net capture percentage across FBR slabs", () => {
    // Base: 150k/mo -> 1.8M/yr -> tax 72,000/yr = 6,000/mo -> net 144,000/mo
    // +33.333% (~200k/mo) -> 2.4M/yr -> tax 162,000/yr = 13,500/mo -> net 186,500/mo
    const res = calculateSalaryIncrementImpact(150_000, 33.333333);
    expect(Math.round(res.newMonthlyGross)).toBe(200_000);
    expect(res.grossRaiseMonthly).toBeCloseTo(50_000, 0);
    expect(res.incrementalTaxMonthly).toBeCloseTo(7_500, 0);
    expect(res.netRaiseMonthly).toBeCloseTo(42_500, 0);
    expect(res.netCapturePercent).toBeCloseTo(85, 0);

    // Zero or negative increment clamps cleanly to zero raise
    const zeroRes = calculateSalaryIncrementImpact(150_000, -10);
    expect(zeroRes.grossRaiseMonthly).toBe(0);
    expect(zeroRes.netRaiseMonthly).toBe(0);
    expect(zeroRes.netCapturePercent).toBe(100);
  });
});
