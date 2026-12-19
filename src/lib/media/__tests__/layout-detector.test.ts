import { describe, expect, it } from "vitest";
import {
  buildTableGridFromItems,
  computeIou,
  nonMaxSuppression,
  sortRegionsReadingOrder,
  type LayoutRegion,
} from "../layout-detector";
import type { PdfTextItemMeta } from "../pdf-layout";

function cell(str: string, x: number, y: number): PdfTextItemMeta {
  return {
    str,
    x,
    y,
    width: str.length * 6,
    height: 10,
    fontName: "Helvetica",
    bold: false,
    italic: false,
  };
}

describe("ONNX layout detector helpers", () => {
  it("computes IoU accurately and applies per-label NMS", () => {
    const a: LayoutRegion = { label: "table", score: 0.92, bbox: [0, 0, 100, 100] };
    const b: LayoutRegion = { label: "table", score: 0.8, bbox: [10, 10, 100, 100] };
    const c: LayoutRegion = { label: "title", score: 0.85, bbox: [0, 0, 100, 100] };
    expect(computeIou(a.bbox, b.bbox)).toBeGreaterThan(0.7);
    const kept = nonMaxSuppression([a, b, c], 0.5);
    expect(kept).toHaveLength(2);
    expect(kept.map((r) => r.label)).toEqual(["table", "title"]);
  });

  it("sorts detected regions in top-to-bottom, left-to-right reading order", () => {
    const sorted = sortRegionsReadingOrder([
      { label: "text", score: 0.9, bbox: [200, 300, 400, 360] },
      { label: "title", score: 0.95, bbox: [40, 20, 300, 60] },
      { label: "text", score: 0.9, bbox: [40, 300, 180, 360] },
    ]);
    expect(sorted.map((r) => r.label)).toEqual(["title", "text", "text"]);
    expect(sorted[1]!.bbox[0]).toBe(40);
  });

  it("builds a clean rectangular table grid from PDF text items", () => {
    const grid = buildTableGridFromItems([
      cell("Course", 40, 700),
      cell("Credits", 200, 700),
      cell("Grade", 320, 700),
      cell("CS-101", 40, 680),
      cell("3", 200, 680),
      cell("A", 320, 680),
    ]);
    expect(grid).toEqual([
      ["Course", "Credits", "Grade"],
      ["CS-101", "3", "A"],
    ]);
  });
});
