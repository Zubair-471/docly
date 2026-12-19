import { describe, expect, it } from "vitest";
import {
  analyzeExtractedTextQuality,
  buildLayoutBlocks,
  detectFontStyle,
  groupItemsIntoLines,
  reconstructPageLayout,
  splitIntoColumns,
  type PdfTextItemMeta,
} from "../pdf-layout";

function item(
  str: string,
  x: number,
  y: number,
  opts: Partial<PdfTextItemMeta> = {},
): PdfTextItemMeta {
  return {
    str,
    x,
    y,
    width: str.length * 5,
    height: 11,
    fontName: "Helvetica",
    bold: false,
    italic: false,
    ...opts,
  };
}

describe("PDF layout reconstruction", () => {
  it("detects bold and italic from fontName and fontFamily", () => {
    expect(detectFontStyle("F1-Bold")).toEqual({ bold: true, italic: false });
    expect(detectFontStyle("F2", "Times New Roman Italic")).toEqual({
      bold: false,
      italic: true,
    });
    expect(detectFontStyle("Arial-BoldItalic")).toEqual({
      bold: true,
      italic: true,
    });
  });

  it("groups fragments on the same Y coordinate into one ordered line", () => {
    const lines = groupItemsIntoLines([
      item("World", 90, 700),
      item("Hello", 40, 701, { bold: true }),
    ]);
    expect(lines).toHaveLength(1);
    expect(lines[0]!.text).toBe("Hello World");
    expect(lines[0]!.segments[0]!.bold).toBe(true);
  });

  it("detects headings, bullets, and merges consecutive paragraph lines", () => {
    const lines = groupItemsIntoLines([
      item("Title", 40, 780, { height: 20, bold: true }),
      item("Section", 40, 740, { height: 15, bold: true }),
      item("First line of body text", 40, 710, { height: 11 }),
      item("continues cleanly here.", 40, 696, { height: 11 }),
      item("• Bullet one", 40, 670, { height: 11 }),
      item("1. Numbered item", 40, 650, { height: 11 }),
    ]);
    const blocks = buildLayoutBlocks(lines, 11);
    expect(blocks.map((b) => b.kind)).toEqual([
      "heading1",
      "heading2",
      "paragraph",
      "bullet",
      "numbered",
    ]);
    expect(blocks[2]!.segments.map((s) => s.text).join("")).toBe(
      "First line of body text continues cleanly here.",
    );
  });

  it("splits clear 2-column layouts so left column precedes right column", () => {
    const items: PdfTextItemMeta[] = [
      item("Left1", 40, 700),
      item("Left2", 40, 680),
      item("Left3", 40, 660),
      item("Left4", 40, 640),
      item("Left5", 40, 620),
      item("Right1", 340, 700),
      item("Right2", 340, 680),
      item("Right3", 340, 660),
      item("Right4", 340, 640),
      item("Right5", 340, 620),
    ];
    const cols = splitIntoColumns(items, 595);
    expect(cols).toHaveLength(2);
    const blocks = reconstructPageLayout(items, 595, 11);
    const joined = blocks.map((b) => b.segments.map((s) => s.text).join("")).join(" ");
    expect(joined.indexOf("Left1")).toBeLessThan(joined.indexOf("Right1"));
  });

  it("flags low text, replacement chars, private-use glyphs, and RTL Urdu scripts", () => {
    const clean = analyzeExtractedTextQuality(
      "This is a clean English paragraph with sufficient length to avoid scanned warnings.",
      1,
    );
    expect(clean.shouldSuggestScanned).toBe(false);
    expect(clean.reasons).toHaveLength(0);

    const broken = analyzeExtractedTextQuality("Bad \uFFFD glyph \uE001\uE002\uE003", 1);
    expect(broken.shouldSuggestScanned).toBe(true);
    expect(broken.replacementCount).toBe(1);
    expect(broken.privateUseCount).toBe(3);

    const urdu = analyzeExtractedTextQuality("یہ اردو متن کی ایک مکمل مثال ہے تاکہ ٹیسٹ پاس ہو جائے۔", 1);
    expect(urdu.hasRtl).toBe(true);
    expect(urdu.shouldSuggestScanned).toBe(true);

    const sparse = analyzeExtractedTextQuality("Hi", 3);
    expect(sparse.shouldSuggestScanned).toBe(true);
    expect(sparse.charsPerPage).toBe(1);
  });
});
