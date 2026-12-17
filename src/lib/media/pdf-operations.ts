import {
  MAX_PDF_BATCH_FILES,
  sanitizeDownloadFilename,
  validateImageUpload,
  validatePdfUpload,
} from "@/lib/media/file-security";

export type PdfPageMode = "a4" | "fit";

export interface PdfOutputResult {
  blob: Blob;
  filename: string;
  pageCount: number;
  outputBytes: number;
}

/**
 * Parses 1-based page range strings like "1-3, 5, 7-8" into sorted unique 0-based indices.
 */
export function parsePageRanges(rangeInput: string, totalPages: number): number[] {
  const trimmed = rangeInput.trim();
  if (!trimmed) {
    throw new Error("Enter at least one page number or range (e.g. 1-3, 5).");
  }
  if (totalPages <= 0) {
    throw new Error("PDF has no pages.");
  }

  const indices = new Set<number>();
  const parts = trimmed.split(",").map((p) => p.trim()).filter(Boolean);

  for (const part of parts) {
    const lowerPart = part.toLowerCase();
    if (lowerPart === "odd" || lowerPart === "even") {
      let matched = 0;
      for (let p = 1; p <= totalPages; p += 1) {
        if ((lowerPart === "odd" && p % 2 === 1) || (lowerPart === "even" && p % 2 === 0)) {
          indices.add(p - 1);
          matched += 1;
        }
      }
      if (matched === 0) {
        throw new Error(
          `No matching pages for "${part}" in a ${totalPages}-page PDF.`,
        );
      }
      continue;
    }

    if (/^\d+$/.test(part)) {
      const page = Number.parseInt(part, 10);
      if (page < 1 || page > totalPages) {
        throw new Error(
          `Page ${page} is out of bounds (PDF has ${totalPages} pages).`,
        );
      }
      indices.add(page - 1);
      continue;
    }

    const match = /^(\d+)\s*-\s*(\d+)$/.exec(part);
    if (!match) {
      throw new Error(
        `Invalid range "${part}". Use formats like "1-3" or "1, 4, 6-8".`,
      );
    }
    const start = Number.parseInt(match[1]!, 10);
    const end = Number.parseInt(match[2]!, 10);
    if (start < 1 || end > totalPages || start > end) {
      throw new Error(
        `Invalid range "${part}" for a ${totalPages}-page PDF.`,
      );
    }
    for (let p = start; p <= end; p += 1) {
      indices.add(p - 1);
    }
  }

  return Array.from(indices).sort((a, b) => a - b);
}

async function normalizeImageToPdfBytes(
  file: File,
): Promise<{ kind: "jpg" | "png"; bytes: Uint8Array }> {
  const buf = new Uint8Array(await file.arrayBuffer());
  const lower = file.name.toLowerCase();
  const mime = file.type.toLowerCase();

  if (mime === "image/png" || lower.endsWith(".png")) {
    return { kind: "png", bytes: buf };
  }
  if (
    mime === "image/jpeg" ||
    mime === "image/jpg" ||
    lower.endsWith(".jpg") ||
    lower.endsWith(".jpeg")
  ) {
    return { kind: "jpg", bytes: buf };
  }

  // Convert WebP or other browser-supported formats via Canvas into JPEG.
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () =>
        reject(new Error(`Could not decode "${file.name}" as an image.`));
      el.src = url;
    });

    const canvas = document.createElement("canvas");
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("2D canvas context unavailable.");
    }
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0);

    const jpgBlob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error("JPEG conversion failed."))),
        "image/jpeg",
        0.92,
      );
    });
    return { kind: "jpg", bytes: new Uint8Array(await jpgBlob.arrayBuffer()) };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function imagesToPdf(
  files: readonly File[],
  pageMode: PdfPageMode,
): Promise<PdfOutputResult> {
  if (files.length === 0) {
    throw new Error("Select at least one image.");
  }
  if (files.length > MAX_PDF_BATCH_FILES) {
    throw new Error(`Maximum ${MAX_PDF_BATCH_FILES} images per PDF batch.`);
  }

  for (const file of files) {
    const check = await validateImageUpload(file);
    if (!check.ok) {
      throw new Error(check.message);
    }
  }

  const { PDFDocument } = await import("pdf-lib");
  const pdfDoc = await PDFDocument.create();

  const A4_W = 595.28;
  const A4_H = 841.89;
  const MARGIN = 24;

  for (const file of files) {
    const normalized = await normalizeImageToPdfBytes(file);
    const embedded =
      normalized.kind === "png"
        ? await pdfDoc.embedPng(normalized.bytes)
        : await pdfDoc.embedJpg(normalized.bytes);

    if (pageMode === "fit") {
      const page = pdfDoc.addPage([embedded.width, embedded.height]);
      page.drawImage(embedded, {
        x: 0,
        y: 0,
        width: embedded.width,
        height: embedded.height,
      });
    } else {
      const page = pdfDoc.addPage([A4_W, A4_H]);
      const availW = A4_W - MARGIN * 2;
      const availH = A4_H - MARGIN * 2;
      const scale = Math.min(availW / embedded.width, availH / embedded.height);
      const drawW = embedded.width * scale;
      const drawH = embedded.height * scale;
      page.drawImage(embedded, {
        x: (A4_W - drawW) / 2,
        y: (A4_H - drawH) / 2,
        width: drawW,
        height: drawH,
      });
    }
  }

  const saved = await pdfDoc.save({ useObjectStreams: true });
  const blob = new Blob([new Uint8Array(saved)], { type: "application/pdf" });
  return {
    blob,
    filename: "images-fixmydocs.pdf",
    pageCount: pdfDoc.getPageCount(),
    outputBytes: blob.size,
  };
}

export async function inspectPdfPageCount(file: File): Promise<number> {
  const check = await validatePdfUpload(file);
  if (!check.ok) {
    throw new Error(check.message);
  }
  const { PDFDocument } = await import("pdf-lib");
  const bytes = new Uint8Array(await file.arrayBuffer());
  const doc = await PDFDocument.load(bytes);
  return doc.getPageCount();
}

export async function mergePdfs(
  files: readonly File[],
): Promise<PdfOutputResult> {
  if (files.length < 2) {
    throw new Error("Select at least 2 PDF files to merge.");
  }
  if (files.length > MAX_PDF_BATCH_FILES) {
    throw new Error(`Maximum ${MAX_PDF_BATCH_FILES} PDFs per merge.`);
  }

  for (const file of files) {
    const check = await validatePdfUpload(file);
    if (!check.ok) {
      throw new Error(check.message);
    }
  }

  const { PDFDocument } = await import("pdf-lib");
  const merged = await PDFDocument.create();

  for (const file of files) {
    const bytes = new Uint8Array(await file.arrayBuffer());
    const src = await PDFDocument.load(bytes);
    const copiedPages = await merged.copyPages(src, src.getPageIndices());
    for (const page of copiedPages) {
      merged.addPage(page);
    }
  }

  const saved = await merged.save({ useObjectStreams: true });
  const blob = new Blob([new Uint8Array(saved)], { type: "application/pdf" });
  return {
    blob,
    filename: "merged-fixmydocs.pdf",
    pageCount: merged.getPageCount(),
    outputBytes: blob.size,
  };
}

export async function extractPdfPages(
  file: File,
  rangeInput: string,
): Promise<PdfOutputResult> {
  const check = await validatePdfUpload(file);
  if (!check.ok) {
    throw new Error(check.message);
  }
  const { PDFDocument } = await import("pdf-lib");
  const bytes = new Uint8Array(await file.arrayBuffer());
  const src = await PDFDocument.load(bytes);
  const totalPages = src.getPageCount();
  const indices = parsePageRanges(rangeInput, totalPages);

  const outDoc = await PDFDocument.create();
  const copied = await outDoc.copyPages(src, indices);
  for (const page of copied) {
    outDoc.addPage(page);
  }

  const saved = await outDoc.save({ useObjectStreams: true });
  const blob = new Blob([new Uint8Array(saved)], { type: "application/pdf" });
  return {
    blob,
    filename: sanitizeDownloadFilename(file.name, "document", "pdf").replace(
      /\.pdf$/i,
      "-pages-fixmydocs.pdf",
    ),
    pageCount: outDoc.getPageCount(),
    outputBytes: blob.size,
  };
}

export interface PdfPageReorderSpec {
  pageNumber: number; // 1-based page index
  rotateDeg?: 0 | 90 | 180 | 270;
}

/**
 * Reorders, subsets/duplicates, and rotates individual pages of a PDF atomically.
 */
export const MAX_REORDER_PAGES = 200;

export async function reorderAndRotatePdfPages(
  file: File,
  sequence: readonly PdfPageReorderSpec[],
): Promise<PdfOutputResult> {
  if (sequence.length === 0) {
    throw new Error("Select at least one page to keep in the output PDF.");
  }
  if (sequence.length > MAX_REORDER_PAGES) {
    throw new Error(
      `At most ${MAX_REORDER_PAGES} pages can be exported in a single reorder run.`,
    );
  }
  const check = await validatePdfUpload(file);
  if (!check.ok) {
    throw new Error(check.message);
  }

  const { PDFDocument, degrees } = await import("pdf-lib");
  const bytes = new Uint8Array(await file.arrayBuffer());
  const src = await PDFDocument.load(bytes);
  const totalPages = src.getPageCount();

  for (const item of sequence) {
    if (item.pageNumber < 1 || item.pageNumber > totalPages) {
      throw new Error(
        `Page ${item.pageNumber} is out of bounds (PDF has ${totalPages} pages).`,
      );
    }
  }

  const outDoc = await PDFDocument.create();
  const indices = sequence.map((item) => item.pageNumber - 1);
  const copied = await outDoc.copyPages(src, indices);

  copied.forEach((page, idx) => {
    outDoc.addPage(page);
    const delta = sequence[idx]?.rotateDeg ?? 0;
    if (delta !== 0) {
      const currentAngle = page.getRotation().angle;
      page.setRotation(degrees((currentAngle + delta) % 360));
    }
  });

  const saved = await outDoc.save({ useObjectStreams: true });
  const blob = new Blob([new Uint8Array(saved)], { type: "application/pdf" });
  const stem = file.name.replace(/\.[^/.]+$/, "");
  return {
    blob,
    filename: sanitizeDownloadFilename(
      `${stem}-reordered-fixmydocs`,
      "reordered-fixmydocs",
      "pdf",
    ),
    pageCount: outDoc.getPageCount(),
    outputBytes: blob.size,
  };
}
