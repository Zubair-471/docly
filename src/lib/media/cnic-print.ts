import { canvasToBlob, decodeImageForCanvas, drawCoverFit } from "./canvas-utils";
import { validateImageUpload } from "./file-security";

export type CnicPrintLayout = "stacked" | "side-by-side" | "two-sets";
export type CnicExportFormat = "image/jpeg" | "application/pdf";

export interface CnicPrintOptions {
  frontFile: File;
  backFile: File | null;
  layout: CnicPrintLayout;
  watermarkText?: string;
  showCutGuides: boolean;
  exportFormat: CnicExportFormat;
}

export interface CnicPrintResult {
  blob: Blob;
  previewBlob: Blob;
  filename: string;
  width: number;
  height: number;
}

// 300 DPI A4 dimensions: 210 × 297 mm -> 2480 × 3508 px
const A4_WIDTH = 2480;
const A4_HEIGHT = 3508;
// CR80 ID-1 card (CNIC) at 300 DPI: 85.6 × 53.98 mm -> ~1011 × 638 px
const CARD_W = 1011;
const CARD_H = 638;

function drawWatermarkOnCard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  text: string,
): void {
  const clean = text.trim();
  if (!clean) return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate((-24 * Math.PI) / 180);
  ctx.fillStyle = "rgba(15, 23, 42, 0.24)";
  ctx.font = "700 34px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(clean.slice(0, 48), 0, -40);
  ctx.fillText(clean.slice(0, 48), 0, 45);
  ctx.restore();
}

export async function renderCnicA4Sheet(
  options: CnicPrintOptions,
): Promise<CnicPrintResult> {
  const frontCheck = await validateImageUpload(options.frontFile);
  if (!frontCheck.ok) {
    throw new Error(frontCheck.message);
  }
  if (options.backFile) {
    const backCheck = await validateImageUpload(options.backFile);
    if (!backCheck.ok) {
      throw new Error(backCheck.message);
    }
  }

  const frontDecoded = await decodeImageForCanvas(options.frontFile);
  const backDecoded = options.backFile
    ? await decodeImageForCanvas(options.backFile)
    : null;

  try {
    const canvas = document.createElement("canvas");
    canvas.width = A4_WIDTH;
    canvas.height = A4_HEIGHT;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Could not initialize 2D canvas context.");
    }

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, A4_WIDTH, A4_HEIGHT);

    const slots: { x: number; y: number; side: "front" | "back" }[] = [];
    if (options.layout === "side-by-side") {
      const gap = 120;
      const startX = Math.round((A4_WIDTH - (CARD_W * 2 + gap)) / 2);
      const y = 420;
      slots.push({ x: startX, y, side: "front" });
      if (backDecoded) {
        slots.push({ x: startX + CARD_W + gap, y, side: "back" });
      }
    } else if (options.layout === "two-sets") {
      const gapX = 120;
      const gapY = 140;
      const startX = Math.round((A4_WIDTH - (CARD_W * 2 + gapX)) / 2);
      const y1 = 420;
      const y2 = y1 + CARD_H + gapY;
      slots.push({ x: startX, y: y1, side: "front" });
      slots.push({ x: startX, y: y2, side: "front" });
      if (backDecoded) {
        slots.push({ x: startX + CARD_W + gapX, y: y1, side: "back" });
        slots.push({ x: startX + CARD_W + gapX, y: y2, side: "back" });
      }
    } else {
      // stacked
      const x = Math.round((A4_WIDTH - CARD_W) / 2);
      const y1 = 460;
      slots.push({ x, y: y1, side: "front" });
      if (backDecoded) {
        slots.push({ x, y: y1 + CARD_H + 160, side: "back" });
      }
    }

    for (const slot of slots) {
      const img = slot.side === "back" && backDecoded ? backDecoded : frontDecoded;
      drawCoverFit(ctx, img.source, img.width, img.height, slot.x, slot.y, CARD_W, CARD_H);
      if (options.watermarkText) {
        drawWatermarkOnCard(
          ctx,
          slot.x,
          slot.y,
          CARD_W,
          CARD_H,
          options.watermarkText,
        );
      }
      if (options.showCutGuides) {
        ctx.strokeStyle = "#94a3b8";
        ctx.lineWidth = 3;
        ctx.setLineDash([12, 8]);
        ctx.strokeRect(slot.x, slot.y, CARD_W, CARD_H);
        ctx.setLineDash([]);
      }
    }

    const previewBlob = await canvasToBlob(canvas, "image/jpeg", 0.92);

    if (options.exportFormat === "application/pdf") {
      const { PDFDocument } = await import("pdf-lib");
      const pdfDoc = await PDFDocument.create();
      const page = pdfDoc.addPage([595.28, 841.89]);
      const jpgBytes = new Uint8Array(await previewBlob.arrayBuffer());
      const embedded = await pdfDoc.embedJpg(jpgBytes);
      page.drawImage(embedded, {
        x: 0,
        y: 0,
        width: 595.28,
        height: 841.89,
      });
      const pdfBytes = await pdfDoc.save();
      const pdfBlob = new Blob([new Uint8Array(pdfBytes)], {
        type: "application/pdf",
      });
      return {
        blob: pdfBlob,
        previewBlob,
        filename: "cnic-a4-print-fixmydocs.pdf",
        width: A4_WIDTH,
        height: A4_HEIGHT,
      };
    }

    return {
      blob: previewBlob,
      previewBlob,
      filename: "cnic-a4-print-fixmydocs.jpg",
      width: A4_WIDTH,
      height: A4_HEIGHT,
    };
  } finally {
    frontDecoded.release();
    backDecoded?.release();
  }
}
