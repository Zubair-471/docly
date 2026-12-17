import { describe, expect, it } from "vitest";
import { buildCompressedFilename } from "../image-kb";

describe("image-kb helpers", () => {
  it("builds sanitized JPEG and WebP filenames with -docly suffix", () => {
    expect(buildCompressedFilename("cnic front.png", "image/jpeg")).toBe(
      "cnic-front-docly.jpg",
    );
    expect(buildCompressedFilename("../../passport?.jpg", "image/webp")).toBe(
      "passport-docly.webp",
    );
  });
});
