import { canvasToBlob, decodeImageForCanvas } from "./canvas-utils";
import { formatFriendlyDocError } from "../tool-storage";
import {
  MAX_IMAGE_FILE_BYTES,
  sanitizeDownloadFilename,
  validateImageUpload,
  validatePdfUpload,
} from "./file-security";
import { renderFormattedHtmlToPdf } from "./rich-html-pdf";
import {
  analyzeExtractedTextQuality,
  type TextQualityReport,
} from "./pdf-layout";
import {
  closePdfDocument,
  extractPdfLayoutPages,
  extractPdfTextLines,
  openPdfDocument,
  renderPdfPageToCanvas,
} from "./pdfjs-client";

export type PdfToWordMode = "editable-text" | "layout-preserving" | "page-images";
export type ImageTargetFormat = "image/jpeg" | "image/png" | "image/webp";

export interface ConvertedOutputItem {
  blob: Blob;
  filename: string;
  label: string;
  outputBytes: number;
}

export async function validateDocxUpload(file: File): Promise<void> {
  if (file.size <= 0) {
    throw new Error(`"${file.name}" is empty (0 bytes).`);
  }
  if (file.size > MAX_IMAGE_FILE_BYTES) {
    throw new Error(`"${file.name}" exceeds the 40 MB browser limit.`);
  }
  const bytes = new Uint8Array(await file.slice(0, 4).arrayBuffer());
  const isZip =
    bytes.length >= 4 &&
    bytes[0] === 0x50 &&
    bytes[1] === 0x4b &&
    bytes[2] === 0x03 &&
    bytes[3] === 0x04;
  if (!isZip || !file.name.toLowerCase().endsWith(".docx")) {
    throw new Error(`"${file.name}" is not a valid .docx Word document.`);
  }
}

function yieldToUi(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

export async function convertPdfToWordDocx(
  file: File,
  mode: PdfToWordMode,
  onProgress?: (current: number, total: number) => void,
): Promise<
  ConvertedOutputItem & {
    extractedChars: number;
    pageCount: number;
    qualityReport?: TextQualityReport;
  }
> {
  const check = await validatePdfUpload(file);
  if (!check.ok) throw new Error(check.message);

  const pdfDoc = await openPdfDocument(file);
  const {
    Document,
    FrameAnchorType,
    FrameWrap,
    HeadingLevel,
    ImageRun,
    Packer,
    PageBreak,
    Paragraph,
    TextRun,
    TextWrappingType,
  } = await import("docx");

  let extractedChars = 0;
  const pageCount = pdfDoc.numPages;

  try {
    if (mode === "editable-text") {
      const pages = await extractPdfLayoutPages(pdfDoc, onProgress);
      const children: InstanceType<typeof Paragraph>[] = [];

      pages.forEach((p, idx) => {
        if (idx > 0) {
          children.push(new Paragraph({ children: [new PageBreak()] }));
        }
        if (p.blocks.length === 0) {
          children.push(
            new Paragraph({
              children: [
                new TextRun({
                  text: `[Page ${p.pageNumber}: No selectable text found — try Visual Page Images mode for scanned PDFs]`,
                  italics: true,
                }),
              ],
            }),
          );
        } else {
          for (const block of p.blocks) {
            const runs = block.segments.map((seg) => {
              extractedChars += seg.text.length;
              return new TextRun({
                text: seg.text,
                bold: seg.bold || undefined,
                italics: seg.italic || undefined,
              });
            });

            if (block.kind === "heading1") {
              children.push(
                new Paragraph({
                  heading: HeadingLevel.HEADING_1,
                  children: runs,
                  spacing: { before: 160, after: 100 },
                }),
              );
            } else if (block.kind === "heading2") {
              children.push(
                new Paragraph({
                  heading: HeadingLevel.HEADING_2,
                  children: runs,
                  spacing: { before: 120, after: 80 },
                }),
              );
            } else if (block.kind === "bullet") {
              children.push(
                new Paragraph({
                  children: runs,
                  bullet: { level: 0 },
                  spacing: { after: 60 },
                }),
              );
            } else {
              children.push(
                new Paragraph({
                  children: runs,
                  spacing: { after: 120 },
                }),
              );
            }
          }
        }
      });

      const doc = new Document({ sections: [{ children }] });
      const blob = await Packer.toBlob(doc);
      const filename = sanitizeDownloadFilename(file.name, "converted", "docx");
      const allText = pages
        .flatMap((p) => p.lines.map((l) => l.text))
        .join("\n");
      return {
        blob,
        filename,
        label: "Editable Word (.docx)",
        outputBytes: blob.size,
        extractedChars,
        pageCount,
        qualityReport: analyzeExtractedTextQuality(allText, pageCount),
      };
    }

    if (mode === "layout-preserving") {
      const layoutPages = await extractPdfLayoutPages(pdfDoc);
      const sections: {
        properties: {
          page: {
            size: { width: number; height: number };
            margin: { top: number; right: number; bottom: number; left: number };
          };
        };
        children: InstanceType<typeof Paragraph>[];
      }[] = [];

      for (let i = 0; i < layoutPages.length; i += 1) {
        const p = layoutPages[i]!;
        onProgress?.(p.pageNumber, pageCount);
        await yieldToUi();

        const pageWidthPt = Math.max(200, p.pageWidth);
        const pageHeightPt = Math.max(200, p.pageHeight);
        const pageWidthTwips = Math.round(pageWidthPt * 20);
        const pageHeightTwips = Math.round(pageHeightPt * 20);
        const pxWidth = Math.round((pageWidthPt * 96) / 72);
        const pxHeight = Math.round((pageHeightPt * 96) / 72);

        const pageChildren: InstanceType<typeof Paragraph>[] = [];
        const canvas = await renderPdfPageToCanvas(pdfDoc, p.pageNumber, 140);
        try {
          const pngBlob = await canvasToBlob(canvas, "image/png");
          const pngBytes = new Uint8Array(await pngBlob.arrayBuffer());
          pageChildren.push(
            new Paragraph({
              children: [
                new ImageRun({
                  type: "png",
                  data: pngBytes,
                  transformation: { width: pxWidth, height: pxHeight },
                  floating: {
                    horizontalPosition: { offset: 0 },
                    verticalPosition: { offset: 0 },
                    behindDocument: true,
                    allowOverlap: true,
                    wrap: { type: TextWrappingType.NONE },
                  },
                }),
              ],
            }),
          );
        } finally {
          canvas.width = 0;
          canvas.height = 0;
        }

        for (const line of p.lines) {
          const xTwips = Math.max(0, Math.round(line.xMin * 20));
          const yTwips = Math.max(
            0,
            Math.round((pageHeightPt - line.y - line.height) * 20),
          );
          const widthTwips = Math.max(
            400,
            Math.round(Math.max(20, line.xMax - line.xMin + 12) * 20),
          );
          const halfPoints = Math.max(12, Math.min(96, Math.round(line.height * 2)));

          const runs = line.segments.map((seg) => {
            extractedChars += seg.text.length;
            return new TextRun({
              text: seg.text,
              bold: seg.bold || undefined,
              italics: seg.italic || undefined,
              size: halfPoints,
            });
          });

          pageChildren.push(
            new Paragraph({
              frame: {
                type: "absolute",
                position: { x: xTwips, y: yTwips },
                width: widthTwips,
                anchor: {
                  horizontal: FrameAnchorType.PAGE,
                  vertical: FrameAnchorType.PAGE,
                },
                wrap: FrameWrap.NOT_BESIDE,
              },
              children: runs,
            }),
          );
        }

        sections.push({
          properties: {
            page: {
              size: { width: pageWidthTwips, height: pageHeightTwips },
              margin: { top: 0, right: 0, bottom: 0, left: 0 },
            },
          },
          children: pageChildren,
        });
      }

      const doc = new Document({ sections });
      const blob = await Packer.toBlob(doc);
      const filename = sanitizeDownloadFilename(file.name, "converted-layout", "docx");
      const allText = layoutPages
        .flatMap((p) => p.lines.map((l) => l.text))
        .join("\n");
      return {
        blob,
        filename,
        label: "Layout-Preserving Word (.docx)",
        outputBytes: blob.size,
        extractedChars,
        pageCount,
        qualityReport: analyzeExtractedTextQuality(allText, pageCount),
      };
    }

    // Visual page images mode (preserves scanned PDFs & complex tables cleanly)
    const children: InstanceType<typeof Paragraph>[] = [];
    for (let p = 1; p <= pageCount; p += 1) {
      onProgress?.(p, pageCount);
      await yieldToUi();
      if (p > 1) {
        children.push(new Paragraph({ children: [new PageBreak()] }));
      }
      const canvas = await renderPdfPageToCanvas(pdfDoc, p, 140);
      try {
        const pngBlob = await canvasToBlob(canvas, "image/png");
        const pngBytes = new Uint8Array(await pngBlob.arrayBuffer());
        const targetWidthPx = 580;
        const targetHeightPx = Math.max(
          100,
          Math.round((canvas.height / Math.max(1, canvas.width)) * targetWidthPx),
        );
        children.push(
          new Paragraph({
            children: [
              new ImageRun({
                type: "png",
                data: pngBytes,
                transformation: {
                  width: targetWidthPx,
                  height: targetHeightPx,
                },
              }),
            ],
          }),
        );
      } finally {
        canvas.width = 0;
        canvas.height = 0;
      }
    }

    const doc = new Document({ sections: [{ children }] });
    const blob = await Packer.toBlob(doc);
    const filename = sanitizeDownloadFilename(file.name, "converted-visual", "docx");
    return {
      blob,
      filename,
      label: "Word (.docx) with Visual Pages",
      outputBytes: blob.size,
      extractedChars: pageCount,
      pageCount,
    };
  } finally {
    await closePdfDocument(pdfDoc);
  }
}

export async function convertPdfToTextOrMarkdown(
  file: File,
  format: "txt" | "md",
): Promise<ConvertedOutputItem & { textContent: string; pageCount: number }> {
  const check = await validatePdfUpload(file);
  if (!check.ok) throw new Error(check.message);

  const pdfDoc = await openPdfDocument(file);
  try {
    const pages = await extractPdfTextLines(pdfDoc);
    const textContent = pages
      .map((p) =>
        format === "md"
          ? `## Page ${p.pageNumber}\n\n${p.lines.join("\n\n")}`
          : `--- Page ${p.pageNumber} ---\n${p.lines.join("\n")}`,
      )
      .join("\n\n");

    const blob = new Blob([textContent], {
      type: format === "md" ? "text/markdown;charset=utf-8" : "text/plain;charset=utf-8",
    });
    return {
      blob,
      filename: sanitizeDownloadFilename(file.name, "extracted", format),
      label: format === "md" ? "Markdown (.md)" : "Plain Text (.txt)",
      outputBytes: blob.size,
      textContent,
      pageCount: pdfDoc.numPages,
    };
  } finally {
    await closePdfDocument(pdfDoc);
  }
}

export async function convertPdfToImages(
  file: File,
  format: "image/jpeg" | "image/png",
  dpi = 150,
  onProgress?: (current: number, total: number) => void,
): Promise<ConvertedOutputItem[]> {
  const check = await validatePdfUpload(file);
  if (!check.ok) throw new Error(check.message);

  const pdfDoc = await openPdfDocument(file);
  const ext = format === "image/png" ? "png" : "jpg";
  const outputs: ConvertedOutputItem[] = [];

  try {
    const pageBase = file.name.replace(/\.[^/.]+$/, "");
    for (let p = 1; p <= pdfDoc.numPages; p += 1) {
      onProgress?.(p, pdfDoc.numPages);
      await yieldToUi();
      const canvas = await renderPdfPageToCanvas(pdfDoc, p, dpi);
      try {
        const blob = await canvasToBlob(canvas, format, 0.92);
        outputs.push({
          blob,
          filename: sanitizeDownloadFilename(
            `${pageBase}-page-${p}`,
            `page-${p}`,
            ext,
          ),
          label: `Page ${p} (${canvas.width} × ${canvas.height} px)`,
          outputBytes: blob.size,
        });
      } finally {
        canvas.width = 0;
        canvas.height = 0;
      }
    }
    return outputs;
  } finally {
    await closePdfDocument(pdfDoc);
  }
}

/**
 * Renders plain/UTF-8 text cleanly onto A4 canvases and packages as a crisp multi-page PDF.
 * Using canvas rendering guarantees Urdu/Arabic/Unicode punctuation never crashes WinAnsi fonts.
 */
export async function renderTextToPdfBlob(
  text: string,
  baseFilename = "document",
): Promise<ConvertedOutputItem & { pageCount: number }> {
  const cleanText = text.replace(/\r\n/g, "\n").trim();
  if (!cleanText) {
    throw new Error("The document contains no readable text to convert.");
  }

  const PAGE_W = 1240; // ~150 DPI A4
  const PAGE_H = 1754;
  const MARGIN = 100;
  const LINE_H = 38;
  const MAX_W = PAGE_W - MARGIN * 2;

  const measureCanvas = document.createElement("canvas");
  const mCtx = measureCanvas.getContext("2d");
  if (!mCtx) throw new Error("Canvas context unavailable.");
  mCtx.font = "400 24px system-ui, -apple-system, 'Segoe UI', sans-serif";

  const wrappedLines: string[] = [];
  for (const rawPara of cleanText.split("\n")) {
    const trimmed = rawPara.trim();
    if (!trimmed) {
      wrappedLines.push("");
      continue;
    }
    const words = trimmed.split(/\s+/);
    let current = "";
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (mCtx.measureText(candidate).width <= MAX_W) {
        current = candidate;
      } else {
        if (current) wrappedLines.push(current);
        current = word;
      }
    }
    if (current) wrappedLines.push(current);
  }

  const linesPerPage = Math.max(10, Math.floor((PAGE_H - MARGIN * 2) / LINE_H));
  const { PDFDocument } = await import("pdf-lib");
  const pdfDoc = await PDFDocument.create();

  for (let start = 0; start < wrappedLines.length; start += linesPerPage) {
    const slice = wrappedLines.slice(start, start + linesPerPage);
    const pageCanvas = document.createElement("canvas");
    pageCanvas.width = PAGE_W;
    pageCanvas.height = PAGE_H;
    const ctx = pageCanvas.getContext("2d");
    if (!ctx) throw new Error("Canvas context unavailable.");

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, PAGE_W, PAGE_H);
    ctx.fillStyle = "#0f172a";
    ctx.font = "400 24px system-ui, -apple-system, 'Segoe UI', sans-serif";
    ctx.textBaseline = "top";

    slice.forEach((line, idx) => {
      if (line) {
        ctx.fillText(line, MARGIN, MARGIN + idx * LINE_H);
      }
    });

    const jpgBlob = await canvasToBlob(pageCanvas, "image/jpeg", 0.9);
    const jpgBytes = new Uint8Array(await jpgBlob.arrayBuffer());
    const embedded = await pdfDoc.embedJpg(jpgBytes);
    const pdfPage = pdfDoc.addPage([595.28, 841.89]);
    pdfPage.drawImage(embedded, { x: 0, y: 0, width: 595.28, height: 841.89 });

    pageCanvas.width = 0;
    pageCanvas.height = 0;
  }

  const outBytes = await pdfDoc.save();
  const blob = new Blob([new Uint8Array(outBytes)], { type: "application/pdf" });
  return {
    blob,
    filename: sanitizeDownloadFilename(baseFilename, "document", "pdf"),
    label: "PDF Document (.pdf)",
    outputBytes: blob.size,
    pageCount: pdfDoc.getPageCount(),
  };
}

export async function convertWordDocxFile(
  file: File,
  target: "pdf" | "html" | "txt",
): Promise<ConvertedOutputItem & { previewHtml?: string }> {
  await validateDocxUpload(file);
  const mammoth = await import("mammoth");
  const buffer = await file.arrayBuffer();

  const mammothInput = {
    arrayBuffer: buffer,
    buffer: new Uint8Array(buffer),
  };

  let rawRes;
  if (target === "txt") {
    try {
      rawRes = await mammoth.extractRawText(mammothInput);
    } catch (err) {
      throw new Error(formatFriendlyDocError(err, "docx"));
    }
    const text = rawRes.value.trim();
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    return {
      blob,
      filename: sanitizeDownloadFilename(file.name, "document", "txt"),
      label: "Plain Text (.txt)",
      outputBytes: blob.size,
    };
  }

  let htmlRes;
  try {
    htmlRes = await mammoth.convertToHtml(mammothInput);
  } catch (err) {
    throw new Error(formatFriendlyDocError(err, "docx"));
  }
  const safeHtmlDoc = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>${file.name.replace(/[<>&"]/g, "")}</title><style>body{font-family:system-ui,-apple-system,sans-serif;max-width:740px;margin:2rem auto;line-height:1.6;padding:0 1.25rem;color:#0f172a;background:#fff}h1,h2,h3,h4{margin:1.2em 0 .5em;line-height:1.3}table{width:100%;border-collapse:collapse;margin:1rem 0}th,td{border:1px solid #cbd5e1;padding:6px 10px;text-align:left}th{background:#f1f5f9}img{max-width:100%;height:auto}</style></head><body>${htmlRes.value}</body></html>`;

  if (target === "html") {
    const blob = new Blob([safeHtmlDoc], { type: "text/html;charset=utf-8" });
    return {
      blob,
      filename: sanitizeDownloadFilename(file.name, "document", "html"),
      label: "Formatted Web HTML (.html)",
      outputBytes: blob.size,
      previewHtml: safeHtmlDoc,
    };
  }

  const pdfOut = await renderFormattedHtmlToPdf(htmlRes.value);
  return {
    blob: pdfOut.blob,
    filename: sanitizeDownloadFilename(file.name, "document", "pdf"),
    label: `Formatted PDF (${pdfOut.pageCount} pages)`,
    outputBytes: pdfOut.blob.size,
    previewHtml: safeHtmlDoc,
  };
}

export async function convertTextToWordDocx(
  text: string,
  baseFilename = "notes",
): Promise<ConvertedOutputItem> {
  const clean = text.replace(/\r\n/g, "\n").trim();
  if (!clean) throw new Error("Enter or upload text before converting to Word.");

  const { Document, Packer, Paragraph, TextRun } = await import("docx");
  const paragraphs = clean.split("\n").map(
    (line) =>
      new Paragraph({
        children: [new TextRun(line)],
        spacing: { after: 120 },
      }),
  );

  const doc = new Document({ sections: [{ children: paragraphs }] });
  const blob = await Packer.toBlob(doc);
  return {
    blob,
    filename: sanitizeDownloadFilename(baseFilename, "document", "docx"),
    label: "Word Document (.docx)",
    outputBytes: blob.size,
  };
}

const MAX_EXPORT_IMAGE_DIM = 3600;

export async function convertImageFormat(
  file: File,
  targetFormat: ImageTargetFormat,
  quality = 0.92,
): Promise<ConvertedOutputItem & { fallbackNote?: string }> {
  const check = await validateImageUpload(file);
  if (!check.ok) throw new Error(check.message);

  const decoded = await decodeImageForCanvas(file);
  const canvas = document.createElement("canvas");
  try {
    const scale = Math.min(
      1,
      MAX_EXPORT_IMAGE_DIM / Math.max(1, decoded.width, decoded.height),
    );
    const outW = Math.max(1, Math.round(decoded.width * scale));
    const outH = Math.max(1, Math.round(decoded.height * scale));
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas context unavailable.");
    if (targetFormat === "image/jpeg") {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, outW, outH);
    }
    ctx.drawImage(decoded.source, 0, 0, outW, outH);

    const blob = await canvasToBlob(canvas, targetFormat, quality);
    const actualMime = (blob.type || targetFormat).toLowerCase();
    const usedFallback =
      targetFormat === "image/webp" && actualMime !== "image/webp";
    const resolvedMime = usedFallback ? actualMime : targetFormat;
    const ext =
      resolvedMime === "image/png"
        ? "png"
        : resolvedMime === "image/webp"
          ? "webp"
          : "jpg";
    const fallbackNote = usedFallback
      ? `Your browser does not support WebP encoding and saved ${ext.toUpperCase()} instead.`
      : undefined;

    return {
      blob,
      filename: sanitizeDownloadFilename(file.name, "converted", ext),
      label: `${ext.toUpperCase()} (${outW} × ${outH} px)`,
      outputBytes: blob.size,
      ...(fallbackNote ? { fallbackNote } : {}),
    };
  } finally {
    canvas.width = 0;
    canvas.height = 0;
    decoded.release();
  }
}
