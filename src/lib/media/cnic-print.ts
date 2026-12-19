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
  grayscale?: boolean;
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
const PX_PER_MM_300DPI = 300 / 25.4;
const A4_WIDTH = 2480;
const A4_HEIGHT = 3508;
const A4_WIDTH_PT = (210 * 72) / 25.4; // 595.28 pt
const A4_HEIGHT_PT = (297 * 72) / 25.4; // 841.89 pt
// CR80 ID-1 card (CNIC) at 300 DPI: 85.6 × 54 mm -> 1011 × 638 px
const CARD_W = Math.round(85.6 * PX_PER_MM_300DPI);
const CARD_H = Math.round(54 * PX_PER_MM_300DPI);
const RULER_100MM_PX = Math.round(100 * PX_PER_MM_300DPI);

export const CNIC_PRINT_METRICS = {
  a4WidthPx: A4_WIDTH,
  a4HeightPx: A4_HEIGHT,
  a4WidthPt: A4_WIDTH_PT,
  a4HeightPt: A4_HEIGHT_PT,
  cardWidthPx: CARD_W,
  cardHeightPx: CARD_H,
  ruler100mmPx: RULER_100MM_PX,
} as const;

function drawCalibrationRuler(ctx: CanvasRenderingContext2D): void {
  const startX = Math.round((A4_WIDTH - RULER_100MM_PX) / 2);
  const baseY = A4_HEIGHT - 210;

  ctx.save();
  ctx.strokeStyle = "#334155";
  ctx.fillStyle = "#334155";
  ctx.lineWidth = 3;

  // Baseline spanning exact 100 mm at 300 DPI
  ctx.beginPath();
  ctx.moveTo(startX, baseY);
  ctx.lineTo(startX + RULER_100MM_PX, baseY);
  ctx.stroke();

  ctx.font = "600 26px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "bottom";

  for (let mm = 0; mm <= 100; mm += 5) {
    const x = startX + mm * PX_PER_MM_300DPI;
    const isMajor = mm % 10 === 0;
    const tickH = isMajor ? 34 : 18;
    ctx.beginPath();
    ctx.moveTo(x, baseY);
    ctx.lineTo(x, baseY - tickH);
    ctx.stroke();
    if (isMajor) {
      ctx.fillText(`${mm}`, x, baseY - tickH - 8);
    }
  }

  ctx.font = "500 24px system-ui, -apple-system, sans-serif";
  ctx.textBaseline = "top";
  ctx.fillStyle = "#475569";
  ctx.fillText(
    "100 mm Calibration Ruler — print at 100% Actual Size (card: 85.6 × 54 mm)",
    A4_WIDTH / 2,
    baseY + 20,
  );
  ctx.restore();
}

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
  // Position in the upper-right corner/band so the lower-middle 13-digit CNIC number stays uncovered.
  ctx.translate(x + w * 0.62, y + h * 0.22);
  ctx.rotate((-18 * Math.PI) / 180);
  ctx.fillStyle = "rgba(15, 23, 42, 0.28)";
  ctx.font = "700 26px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(clean.slice(0, 56), 0, 0);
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

  const canvas = document.createElement("canvas");
  try {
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
      if (options.grayscale) {
        ctx.save();
        ctx.filter = "grayscale(100%) contrast(1.06)";
      }
      drawCoverFit(ctx, img.source, img.width, img.height, slot.x, slot.y, CARD_W, CARD_H);
      if (options.grayscale) {
        ctx.restore();
      }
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

    drawCalibrationRuler(ctx);

    const previewBlob = await canvasToBlob(canvas, "image/jpeg", 0.92);

    if (options.exportFormat === "application/pdf") {
      const { PDFDocument } = await import("pdf-lib");
      const pdfDoc = await PDFDocument.create();
      const page = pdfDoc.addPage([A4_WIDTH_PT, A4_HEIGHT_PT]);
      const jpgBytes = new Uint8Array(await previewBlob.arrayBuffer());
      const embedded = await pdfDoc.embedJpg(jpgBytes);
      page.drawImage(embedded, {
        x: 0,
        y: 0,
        width: A4_WIDTH_PT,
        height: A4_HEIGHT_PT,
      });
      const pdfBytes = await pdfDoc.save();
      const pdfBlob = new Blob([new Uint8Array(pdfBytes)], {
        type: "application/pdf",
      });
      return {
        blob: pdfBlob,
        previewBlob,
        filename: "cnic-a4-print-docly.pdf",
        width: A4_WIDTH,
        height: A4_HEIGHT,
      };
    }

    return {
      blob: previewBlob,
      previewBlob,
      filename: "cnic-a4-print-docly.jpg",
      width: A4_WIDTH,
      height: A4_HEIGHT,
    };
  } finally {
    canvas.width = 0;
    canvas.height = 0;
    frontDecoded.release();
    backDecoded?.release();
  }
}
