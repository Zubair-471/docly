import { sanitizeDownloadFilename, validatePdfUpload } from "./file-security";

export type PdfAnnotationType = "text" | "check" | "cross" | "redact" | "signature";

export interface PdfAnnotationItem {
  id: string;
  pageIndex: number; // 0-based original page index
  type: PdfAnnotationType;
  /** Normalized position [0..1] from top-left corner */
  xPct: number;
  yPct: number;
  text?: string;
  fontSize?: number;
  colorHex?: string;
  widthPct?: number;
  heightPct?: number;
  imageBytes?: Uint8Array;
  imageMime?: "image/png" | "image/jpeg";
}

export interface PdfEditExportOptions {
  file: File;
  annotations: PdfAnnotationItem[];
  rotationsByPage: Record<number, 0 | 90 | 180 | 270>;
  deletedPages: Set<number>;
}

function hexToRgb(hex = "#0f172a") {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return { r: 0.06, g: 0.09, b: 0.16 };
  const n = Number.parseInt(clean, 16);
  if (Number.isNaN(n)) return { r: 0.06, g: 0.09, b: 0.16 };
  return {
    r: ((n >> 16) & 255) / 255,
    g: ((n >> 8) & 255) / 255,
    b: (n & 255) / 255,
  };
}

export function normalizeWinAnsiText(text: string): string {
  return text
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\u2026/g, "...")
    .replace(/\u20A8|\u20B9/g, "Rs.")
    .replace(/\u20AC/g, "EUR ")
    .replace(/\u00A3/g, "GBP ")
    .replace(/[^\x20-\x7E]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function placeBoxForRotation(
  basePt: { x: number; y: number; rotDeg: number },
  boxW: number,
  boxH: number,
  pageW: number,
  pageH: number,
): { x: number; y: number; rotDeg: number } {
  if (basePt.rotDeg === 90) {
    return {
      x: Math.max(0, Math.min(pageW, basePt.x + boxH)),
      y: Math.max(0, basePt.y),
      rotDeg: 90,
    };
  }
  if (basePt.rotDeg === 180) {
    return {
      x: Math.max(0, basePt.x),
      y: Math.max(0, Math.min(pageH, basePt.y + boxH)),
      rotDeg: 180,
    };
  }
  if (basePt.rotDeg === 270) {
    return {
      x: Math.max(0, basePt.x - boxH),
      y: Math.max(0, basePt.y),
      rotDeg: 270,
    };
  }
  return {
    x: Math.max(0, basePt.x),
    y: Math.max(0, basePt.y - boxH),
    rotDeg: 0,
  };
}
function mapVisualToMediaBox(
  xPct: number,
  yPct: number,
  width: number,
  height: number,
  totalRot: number,
): { x: number; y: number; rotDeg: number } {
  const normRot = ((totalRot % 360) + 360) % 360;
  const x = Math.max(0, Math.min(1, xPct));
  const y = Math.max(0, Math.min(1, yPct));

  if (normRot === 90) {
    return { x: y * width, y: x * height, rotDeg: 90 };
  }
  if (normRot === 180) {
    return { x: (1 - x) * width, y: y * height, rotDeg: 180 };
  }
  if (normRot === 270) {
    return { x: (1 - y) * width, y: (1 - x) * height, rotDeg: 270 };
  }
  return { x: x * width, y: (1 - y) * height, rotDeg: 0 };
}

export async function exportEditedPdf(
  options: PdfEditExportOptions,
): Promise<{ blob: Blob; filename: string; pageCount: number; outputBytes: number }> {
  const check = await validatePdfUpload(options.file);
  if (!check.ok) {
    throw new Error(check.message);
  }

  const { PDFDocument, StandardFonts, degrees, rgb } = await import("pdf-lib");
  const srcBytes = new Uint8Array(await options.file.arrayBuffer());
  const srcDoc = await PDFDocument.load(srcBytes);
  const outDoc = await PDFDocument.create();
  const font = await outDoc.embedFont(StandardFonts.HelveticaBold);

  const totalPages = srcDoc.getPageCount();
  const keptIndices: number[] = [];
  for (let i = 0; i < totalPages; i += 1) {
    if (!options.deletedPages.has(i)) {
      keptIndices.push(i);
    }
  }

  if (keptIndices.length === 0) {
    throw new Error("At least 1 page must remain in the exported PDF.");
  }

  const copiedPages = await outDoc.copyPages(srcDoc, keptIndices);

  for (let outIdx = 0; outIdx < copiedPages.length; outIdx += 1) {
    const origIdx = keptIndices[outIdx]!;
    const page = copiedPages[outIdx]!;
    outDoc.addPage(page);

    const rotDelta = options.rotationsByPage[origIdx] ?? 0;
    const finalRot = (page.getRotation().angle + rotDelta) % 360;
    if (rotDelta !== 0) {
      page.setRotation(degrees(finalRot));
    }

    const { width, height } = page.getSize();
    const pageAnnotations = options.annotations.filter(
      (a) => a.pageIndex === origIdx,
    );

    for (const ann of pageAnnotations) {
      const basePt = mapVisualToMediaBox(
        ann.xPct,
        ann.yPct,
        width,
        height,
        finalRot,
      );

      if (ann.type === "redact") {
        const boxW = (ann.widthPct ?? 0.2) * (finalRot % 180 === 0 ? width : height);
        const boxH = (ann.heightPct ?? 0.045) * (finalRot % 180 === 0 ? height : width);
        const pos = placeBoxForRotation(basePt, boxW, boxH, width, height);
        const c = hexToRgb(ann.colorHex ?? "#ffffff");
        page.drawRectangle({
          x: pos.x,
          y: pos.y,
          width: boxW,
          height: boxH,
          color: rgb(c.r, c.g, c.b),
          rotate: degrees(pos.rotDeg),
        });
      } else if (ann.type === "signature" && ann.imageBytes) {
        const imgW = (ann.widthPct ?? 0.22) * (finalRot % 180 === 0 ? width : height);
        const imgH = (ann.heightPct ?? 0.08) * (finalRot % 180 === 0 ? height : width);
        const pos = placeBoxForRotation(basePt, imgW, imgH, width, height);
        const embedded =
          ann.imageMime === "image/png"
            ? await outDoc.embedPng(ann.imageBytes)
            : await outDoc.embedJpg(ann.imageBytes);
        page.drawImage(embedded, {
          x: pos.x,
          y: pos.y,
          width: imgW,
          height: imgH,
          rotate: degrees(pos.rotDeg),
        });
      } else {
        const rawText =
          ann.type === "check"
            ? "V"
            : ann.type === "cross"
              ? "X"
              : normalizeWinAnsiText(ann.text ?? "");
        if (!rawText) continue;
        const size = Math.max(8, Math.min(48, ann.fontSize ?? 14));
        const pos = placeBoxForRotation(basePt, size, size, width, height);
        const c = hexToRgb(ann.colorHex ?? "#0f172a");
        page.drawText(rawText, {
          x: pos.x,
          y: pos.y,
          size,
          font,
          color: rgb(c.r, c.g, c.b),
          rotate: degrees(pos.rotDeg),
        });
      }
    }
  }

  const outBytes = await outDoc.save();
  const blob = new Blob([new Uint8Array(outBytes)], { type: "application/pdf" });
  const baseStem = options.file.name.replace(/\.[^/.]+$/, "");
  return {
    blob,
    filename: sanitizeDownloadFilename(
      `${baseStem}-edited`,
      "edited-document",
      "pdf",
    ),
    pageCount: outDoc.getPageCount(),
    outputBytes: blob.size,
  };
}
