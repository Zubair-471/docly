import { canvasToBlob } from "./canvas-utils";
import { sanitizeDownloadFilename, validatePdfUpload } from "./file-security";
import {
  closePdfDocument,
  openPdfDocument,
  renderPdfPageToCanvas,
} from "./pdfjs-client";

export interface PdfCompressOptions {
  file: File;
  dpi: 96 | 130 | 170;
  jpegQuality: number; // 0.4 .. 0.9
  onProgress?: (current: number, total: number) => void;
}

export interface PdfCompressResult {
  blob: Blob;
  filename: string;
  originalBytes: number;
  outputBytes: number;
  pageCount: number;
  savedPercent: number;
}

export async function compressPdfFile(
  options: PdfCompressOptions,
): Promise<PdfCompressResult> {
  const check = await validatePdfUpload(options.file);
  if (!check.ok) {
    throw new Error(check.message);
  }

  const pdfDoc = await openPdfDocument(options.file);
  const { PDFDocument } = await import("pdf-lib");
  const outPdf = await PDFDocument.create();
  const total = pdfDoc.numPages;

  try {
    for (let pageNum = 1; pageNum <= total; pageNum += 1) {
      options.onProgress?.(pageNum, total);
      await new Promise<void>((resolve) => setTimeout(resolve, 0));
      const canvas = await renderPdfPageToCanvas(pdfDoc, pageNum, options.dpi);
      try {
        const jpgBlob = await canvasToBlob(
          canvas,
          "image/jpeg",
          Math.min(0.92, Math.max(0.35, options.jpegQuality)),
        );
        const jpgBytes = new Uint8Array(await jpgBlob.arrayBuffer());
        const embedded = await outPdf.embedJpg(jpgBytes);

        // Preserve physical page dimensions in PDF points (72 pt/in)
        const scaleBack = 72 / options.dpi;
        const pageW = Math.max(72, canvas.width * scaleBack);
        const pageH = Math.max(72, canvas.height * scaleBack);
        const page = outPdf.addPage([pageW, pageH]);
        page.drawImage(embedded, {
          x: 0,
          y: 0,
          width: pageW,
          height: pageH,
        });
      } finally {
        canvas.width = 0;
        canvas.height = 0;
      }
    }
  } finally {
    await closePdfDocument(pdfDoc);
  }

  const outBytes = await outPdf.save({ useObjectStreams: true });
  const blob = new Blob([new Uint8Array(outBytes)], { type: "application/pdf" });
  const originalBytes = options.file.size;
  const outputBytes = blob.size;
  const savedPercent =
    originalBytes > 0
      ? Math.max(0, Math.round(((originalBytes - outputBytes) / originalBytes) * 100))
      : 0;

  const stem = options.file.name.replace(/\.[^/.]+$/, "");
  return {
    blob,
    filename: sanitizeDownloadFilename(
      `${stem}-compressed`,
      "compressed",
      "pdf",
    ),
    originalBytes,
    outputBytes,
    pageCount: total,
    savedPercent,
  };
}
