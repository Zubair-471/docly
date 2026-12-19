import type { PDFDocumentProxy } from "pdfjs-dist";
import { withBasePath } from "@/lib/brand";
import {
  detectFontStyle,
  groupItemsIntoLines,
  reconstructPageLayout,
  type LayoutBlock,
  type PdfTextItemMeta,
  type ReconstructedLine,
} from "./pdf-layout";

let workerConfigured = false;

async function getPdfJs() {
  const pdfjs = await import("pdfjs-dist");
  if (!workerConfigured && typeof window !== "undefined") {
    pdfjs.GlobalWorkerOptions.workerSrc = withBasePath("/pdf.worker.min.mjs");
    workerConfigured = true;
  }
  return pdfjs;
}

export async function openPdfDocument(file: Blob): Promise<PDFDocumentProxy> {
  const pdfjs = await getPdfJs();
  const data = new Uint8Array(await file.arrayBuffer());
  const task = pdfjs.getDocument({ data });
  try {
    return await task.promise;
  } catch (err) {
    const name = err instanceof Error ? err.name : "";
    const msg = err instanceof Error ? err.message : "";
    if (name === "PasswordException" || /password/i.test(msg)) {
      throw new Error(
        "This PDF is password-protected. Unlock or remove its password first, then try again.",
      );
    }
    if (
      name === "InvalidPDFException" ||
      name === "FormatError" ||
      /invalid pdf|corrupt/i.test(msg)
    ) {
      throw new Error(
        "This file could not be read as a valid PDF. It may be corrupted or incomplete.",
      );
    }
    throw new Error(
      "Could not open this PDF in your browser. Please verify the file is valid and try again.",
    );
  }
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

export interface ExtractedPdfLayoutPage {
  pageNumber: number;
  pageWidth: number;
  pageHeight: number;
  blocks: LayoutBlock[];
  lines: ReconstructedLine[];
}

export async function extractPdfLayoutPages(
  pdfDoc: PDFDocumentProxy,
  onProgress?: (current: number, total: number) => void,
): Promise<ExtractedPdfLayoutPage[]> {
  const pages: ExtractedPdfLayoutPage[] = [];

  for (let p = 1; p <= pdfDoc.numPages; p += 1) {
    onProgress?.(p, pdfDoc.numPages);
    const page = await pdfDoc.getPage(p);
    const viewport = page.getViewport({ scale: 1 });
    const content = await page.getTextContent();
    const styles = content.styles as Record<string, { fontFamily?: string } | undefined>;

    const items: PdfTextItemMeta[] = [];
    for (const raw of content.items) {
      if (!("str" in raw)) continue;
      if (!raw.str) continue;
      const transform = raw.transform ?? [1, 0, 0, 10, 0, 0];
      const height = Math.abs(raw.height || transform[3] || 10);
      const styleInfo = styles[raw.fontName];
      const { bold, italic } = detectFontStyle(raw.fontName ?? "", styleInfo?.fontFamily);
      items.push({
        str: raw.str,
        x: transform[4] ?? 0,
        y: transform[5] ?? 0,
        width: Math.max(0, raw.width ?? 0),
        height,
        fontName: raw.fontName ?? "",
        bold,
        italic,
      });
    }

    const lines = groupItemsIntoLines(items);
    const blocks = reconstructPageLayout(items, viewport.width);
    page.cleanup();
    pages.push({
      pageNumber: p,
      pageWidth: viewport.width,
      pageHeight: viewport.height,
      blocks,
      lines,
    });
  }

  return pages;
}
