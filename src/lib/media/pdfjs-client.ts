import type { PDFDocumentProxy } from "pdfjs-dist";

let workerConfigured = false;

async function getPdfJs() {
  const pdfjs = await import("pdfjs-dist");
  if (!workerConfigured && typeof window !== "undefined") {
    const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
    pdfjs.GlobalWorkerOptions.workerSrc = `${basePath}/pdf.worker.min.mjs`;
    workerConfigured = true;
  }
  return pdfjs;
}

export async function openPdfDocument(file: Blob): Promise<PDFDocumentProxy> {
  const pdfjs = await getPdfJs();
  const data = new Uint8Array(await file.arrayBuffer());
  const task = pdfjs.getDocument({ data });
  return task.promise;
}

export async function closePdfDocument(
  pdfDoc: PDFDocumentProxy | null | undefined,
): Promise<void> {
  if (!pdfDoc) return;
  try {
    await pdfDoc.cleanup();
  } catch {
    // Ignore cleanup errors during teardown.
  }
  try {
    await pdfDoc.loadingTask?.destroy?.();
  } catch {
    // Ignore transport teardown errors.
  }
}

export async function renderPdfPageToCanvas(
  pdfDoc: PDFDocumentProxy,
  pageNumber: number,
  dpi = 150,
  rotationDelta = 0,
): Promise<HTMLCanvasElement> {
  const page = await pdfDoc.getPage(pageNumber);
  const scale = dpi / 72;
  const totalRot = (((page.rotate + rotationDelta) % 360) + 360) % 360;
  const viewport = page.getViewport({ scale, rotation: totalRot });

  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(viewport.width));
  canvas.height = Math.max(1, Math.round(viewport.height));

  await page.render({
    canvas,
    viewport,
  }).promise;

  page.cleanup();
  return canvas;
}

export interface ExtractedPdfPageText {
  pageNumber: number;
  lines: string[];
}

export async function extractPdfTextLines(
  pdfDoc: PDFDocumentProxy,
): Promise<ExtractedPdfPageText[]> {
  const pages: ExtractedPdfPageText[] = [];

  for (let p = 1; p <= pdfDoc.numPages; p += 1) {
    const page = await pdfDoc.getPage(p);
    const content = await page.getTextContent();
    const lines: string[] = [];
    let currentLine = "";

    for (const item of content.items) {
      if (!("str" in item)) continue;
      const text = item.str;
      if (text) {
        currentLine += (currentLine && !currentLine.endsWith(" ") && !text.startsWith(" ") ? " " : "") + text;
      }
      if (item.hasEOL) {
        const trimmed = currentLine.trim();
        if (trimmed) lines.push(trimmed);
        currentLine = "";
      }
    }
    const leftover = currentLine.trim();
    if (leftover) lines.push(leftover);

    page.cleanup();
    pages.push({ pageNumber: p, lines });
  }

  return pages;
}
