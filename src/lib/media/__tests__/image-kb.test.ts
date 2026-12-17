import { describe, expect, it } from "vitest";
import { buildCompressedFilename } from "../image-kb";

describe("image-kb helpers", () => {
  it("builds sanitized JPEG and WebP filenames with -fixmydocs suffix", () => {
    expect(buildCompressedFilename("cnic front.png", "image/jpeg")).toBe(
      "cnic-front-fixmydocs.jpg",
    );
    expect(buildCompressedFilename("../../passport?.jpg", "image/webp")).toBe(
      "passport-fixmydocs.webp",
    );
  });
});
