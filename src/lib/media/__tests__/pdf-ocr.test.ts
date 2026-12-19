import { describe, expect, it } from "vitest";
import {
  getOcrDownloadSizeEstimate,
  preprocessPixelsForOcr,
} from "../pdf-ocr";

describe("PDF OCR helpers", () => {
  it("converts RGB pixels to stretched grayscale in place", () => {
    // 2 pixels: dark-ish gray (50,50,50) and light-ish gray (150,150,150)
    const pixels = new Uint8ClampedArray([
      50, 50, 50, 255,
      150, 150, 150, 255,
    ]);
    preprocessPixelsForOcr(pixels);
    expect(pixels[0]).toBe(0);
    expect(pixels[1]).toBe(0);
    expect(pixels[2]).toBe(0);
    expect(pixels[4]).toBe(255);
    expect(pixels[5]).toBe(255);
    expect(pixels[6]).toBe(255);
  });

  it("reports clear download size estimates per language selection", () => {
    expect(getOcrDownloadSizeEstimate("eng")).toContain("2–4 MB");
    expect(getOcrDownloadSizeEstimate("urd")).toContain("2–4 MB");
    expect(getOcrDownloadSizeEstimate("eng+urd")).toContain("4–8 MB");
  });
});
