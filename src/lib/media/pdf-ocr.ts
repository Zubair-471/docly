import { sanitizeDownloadFilename, validatePdfUpload } from "./file-security";
import type { ConvertedOutputItem } from "./doc-converter";
import {
  closePdfDocument,
  openPdfDocument,
  renderPdfPageToCanvas,
} from "./pdfjs-client";

export type OcrLanguage = "eng" | "urd" | "eng+urd";

export const MAX_OCR_PAGES = 25;

export function getOcrDownloadSizeEstimate(language: OcrLanguage): string {
  if (language === "eng+urd") return "~4–8 MB (English + Urdu models)";
  return "~2–4 MB (single language model)";
}

/**
 * In-place grayscale + gentle contrast stretch to improve OCR readability
 * on phone-camera scans without allocating heavy extra buffers.
 */
export function preprocessPixelsForOcr(data: Uint8ClampedArray): void {
  let min = 255;
  let max = 0;
  for (let i = 0; i < data.length; i += 4) {
    const lum = Math.round(
      0.299 * data[i]! + 0.587 * data[i + 1]! + 0.114 * data[i + 2]!,
    );
    if (lum < min) min = lum;
    if (lum > max) max = lum;
  }
  const range = Math.max(1, max - min);
  for (let i = 0; i < data.length; i += 4) {
    const lum =
      0.299 * data[i]! + 0.587 * data[i + 1]! + 0.114 * data[i + 2]!;
    const stretched = Math.max(
      0,
      Math.min(255, Math.round(((lum - min) / range) * 255)),
    );
    data[i] = stretched;
    data[i + 1] = stretched;
    data[i + 2] = stretched;
  }
}

function preprocessCanvasForOcr(canvas: HTMLCanvasElement): void {
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return;
  const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  preprocessPixelsForOcr(imgData.data);
  ctx.putImageData(imgData, 0, 0);
}

function yieldToUi(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

export async function convertPdfWithOcrToDocx(params: {
  file: File;
  language: OcrLanguage;
  dpi?: number;
  signal?: AbortSignal;
  onProgress?: (info: {
    current: number;
    total: number;
    status: string;
  }) => void;
}): Promise<
  ConvertedOutputItem & {
    extractedChars: number;
    pageCount: number;
    recognizedText: string;
  }
> {
  const { file, language, dpi = 200, signal, onProgress } = params;
  const check = await validatePdfUpload(file);
  if (!check.ok) throw new Error(check.message);

  if (signal?.aborted) {
    throw new Error("OCR cancelled.");
  }

  const pdfDoc = await openPdfDocument(file);
  const pageCount = Math.min(pdfDoc.numPages, MAX_OCR_PAGES);
  if (pdfDoc.numPages > MAX_OCR_PAGES) {
    await closePdfDocument(pdfDoc);
    throw new Error(
      `OCR mode is limited to ${MAX_OCR_PAGES} pages to prevent mobile memory crashes. Split the PDF first using PDF Merge & Split.`,
    );
  }

  onProgress?.({
    current: 0,
    total: pageCount,
    status: `Loading OCR engine (${getOcrDownloadSizeEstimate(language)})…`,
  });

  const { createWorker } = await import("tesseract.js");
  const { Document, Packer, PageBreak, Paragraph, TextRun } =
    await import("docx");

  const worker = await createWorker(language, 1, {
    logger: (msg) => {
      if (msg.status === "recognizing text" && typeof msg.progress === "number") {
        onProgress?.({
          current: currentPageIndex,
          total: pageCount,
          status: `OCR page ${currentPageIndex}/${pageCount} (${Math.round(msg.progress * 100)}%)`,
        });
      }
    },
  });

  let currentPageIndex = 1;
  const abortHandler = () => {
    void worker.terminate();
  };
  signal?.addEventListener("abort", abortHandler, { once: true });

  const isRtl = language === "urd" || language === "eng+urd";
  const allPageTexts: string[] = [];
  const children: InstanceType<typeof Paragraph>[] = [];
  let extractedChars = 0;

  try {
    for (let p = 1; p <= pageCount; p += 1) {
      if (signal?.aborted) throw new Error("OCR cancelled.");
      currentPageIndex = p;
      onProgress?.({
        current: p,
        total: pageCount,
        status: `Rendering page ${p}/${pageCount} at ${dpi} DPI…`,
      });
      await yieldToUi();

      const canvas = await renderPdfPageToCanvas(pdfDoc, p, dpi);
      try {
        preprocessCanvasForOcr(canvas);
        const {
          data: { text },
        } = await worker.recognize(canvas);
        if (signal?.aborted) throw new Error("OCR cancelled.");

        const clean = text.trim();
        allPageTexts.push(`--- Page ${p} ---\n${clean}`);

        if (p > 1) {
          children.push(new Paragraph({ children: [new PageBreak()] }));
        }

        const lines = clean
          .split(/\r?\n/)
          .map((l) => l.trim())
          .filter(Boolean);

        if (lines.length === 0) {
          children.push(
            new Paragraph({
              children: [
                new TextRun({
                  text: `[Page ${p}: No readable text recognized]`,
                  italics: true,
                }),
              ],
            }),
          );
        } else {
          for (const line of lines) {
            extractedChars += line.length;
            children.push(
              new Paragraph({
                bidirectional: isRtl || undefined,
                children: [
                  new TextRun({
                    text: line,
                    rightToLeft: isRtl || undefined,
                    font: isRtl ? "Noto Nastaliq Urdu" : "Calibri",
                  }),
                ],
                spacing: { after: 100 },
              }),
            );
          }
        }
      } finally {
        canvas.width = 0;
        canvas.height = 0;
      }
    }

    const doc = new Document({ sections: [{ children }] });
    const blob = await Packer.toBlob(doc);
    const filename = sanitizeDownloadFilename(file.name, "ocr-converted", "docx");
    return {
      blob,
      filename,
      label: `OCR Word (.docx · ${language.toUpperCase()})`,
      outputBytes: blob.size,
      extractedChars,
      pageCount,
      recognizedText: allPageTexts.join("\n\n"),
    };
  } finally {
    signal?.removeEventListener("abort", abortHandler);
    try {
      await worker.terminate();
    } catch {
      // Already terminated on cancel.
    }
    await closePdfDocument(pdfDoc);
  }
}
