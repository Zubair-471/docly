import { describe, expect, it } from "vitest";
import {
  MAX_IMAGE_FILE_BYTES,
  MAX_PDF_FILE_BYTES,
  sanitizeDownloadFilename,
  validateImageUpload,
  validatePdfUpload,
} from "../file-security";

describe("file-security", () => {
  it("accepts valid JPEG, PNG, and WebP magic-byte signatures", async () => {
    const jpeg = new File([new Uint8Array([0xff, 0xd8, 0xff, 0xe0])], "photo.jpg", {
      type: "image/jpeg",
    });
    const png = new File(
      [new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])],
      "scan.png",
      { type: "image/png" },
    );
    const webp = new File(
      [
        new Uint8Array([
          0x52, 0x49, 0x46, 0x46, 0x24, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50,
        ]),
      ],
      "doc.webp",
      { type: "image/webp" },
    );

    expect(await validateImageUpload(jpeg)).toEqual({
      ok: true,
      mimeType: "image/jpeg",
    });
    expect(await validateImageUpload(png)).toEqual({
      ok: true,
      mimeType: "image/png",
    });
    expect(await validateImageUpload(webp)).toEqual({
      ok: true,
      mimeType: "image/webp",
    });
  });

  it("blocks SVG uploads by extension or MIME type", async () => {
    const svgByExt = new File(
      ['<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'],
      "avatar.svg",
      { type: "text/plain" },
    );
    const svgByMime = new File(
      [new Uint8Array([0xff, 0xd8, 0xff, 0xe0])],
      "sneaky.jpg",
      { type: "image/svg+xml" },
    );

    const resExt = await validateImageUpload(svgByExt);
    const resMime = await validateImageUpload(svgByMime);
    expect(resExt.ok).toBe(false);
    expect(resMime.ok).toBe(false);
    if (!resExt.ok) {
      expect(resExt.message).toMatch(/SVG files are blocked/i);
    }
  });

  it("rejects spoofed images whose bytes do not match JPEG/PNG/WebP", async () => {
    const fakeJpg = new File(
      ["<html><body><script>evil()</script></body></html>"],
      "passport.jpg",
      { type: "image/jpeg" },
    );
    const res = await validateImageUpload(fakeJpg);
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.message).toMatch(/signature mismatch/i);
    }
  });

  it("rejects empty and oversized image and PDF uploads", async () => {
    const emptyImg = new File([], "empty.jpg", { type: "image/jpeg" });
    expect((await validateImageUpload(emptyImg)).ok).toBe(false);

    const hugeImg = new File([new Uint8Array([0xff, 0xd8, 0xff])], "huge.jpg", {
      type: "image/jpeg",
    });
    Object.defineProperty(hugeImg, "size", { value: MAX_IMAGE_FILE_BYTES + 1 });
    const hugeImgRes = await validateImageUpload(hugeImg);
    expect(hugeImgRes.ok).toBe(false);
    if (!hugeImgRes.ok) {
      expect(hugeImgRes.message).toMatch(/40 MB/i);
    }

    const hugePdf = new File(["%PDF-1.7"], "huge.pdf", {
      type: "application/pdf",
    });
    Object.defineProperty(hugePdf, "size", { value: MAX_PDF_FILE_BYTES + 1 });
    const hugePdfRes = await validatePdfUpload(hugePdf);
    expect(hugePdfRes.ok).toBe(false);
    if (!hugePdfRes.ok) {
      expect(hugePdfRes.message).toMatch(/100 MB/i);
    }
  });

  it("validates PDF %PDF- headers and rejects disguised non-PDF files", async () => {
    const validPdf = new File(["%PDF-1.7\n1 0 obj"], "degree.pdf", {
      type: "application/pdf",
    });
    expect(await validatePdfUpload(validPdf)).toEqual({
      ok: true,
      mimeType: "application/pdf",
    });

    const fakePdf = new File(["#!/bin/sh\nrm -rf /"], "transcript.pdf", {
      type: "application/pdf",
    });
    const fakeRes = await validatePdfUpload(fakePdf);
    expect(fakeRes.ok).toBe(false);
    if (!fakeRes.ok) {
      expect(fakeRes.message).toMatch(/%PDF-/i);
    }
  });

  it("sanitizes output filenames against path traversal and unsafe characters", () => {
    expect(
      sanitizeDownloadFilename(
        "../../etc/passwd?foo=<script>",
        "output",
        "jpg",
      ),
    ).toBe("passwd-foo-script.jpg");

    expect(
      sanitizeDownloadFilename("C:\\Users\\Alice\\..cnic..", "doc", ".pdf"),
    ).toBe("cnic.pdf");

    expect(sanitizeDownloadFilename("...", "fallback-file", "png")).toBe(
      "fallback-file.png",
    );
  });

  it("returns a friendly error for iPhone HEIC/HEIF images (extension or ftyp signature)", async () => {
    const heicBytes = new Uint8Array([
      0x00, 0x00, 0x00, 0x18, 0x66, 0x74, 0x79, 0x70, 0x68, 0x65, 0x69, 0x63,
    ]);
    const file = new File([heicBytes], "IMG_1234.jpg", { type: "image/jpeg" });
    const res = await validateImageUpload(file);
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.message).toMatch(/HEIC\/HEIF/i);
    }
  });
});
