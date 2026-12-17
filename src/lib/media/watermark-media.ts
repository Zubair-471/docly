import { canvasToBlob, decodeImageForCanvas } from "./canvas-utils";
import {
  sanitizeDownloadFilename,
  validateImageUpload,
  validatePdfUpload,
} from "./file-security";
import { formatFriendlyDocError } from "../tool-storage";

export interface WatermarkOptions {
  text: string;
  opacity: number; // 0.1 to 0.7
  angleDeg: number; // e.g. -35
  colorHex: string; // #0f172a, #dc2626, #0d6e63
  tiled: boolean;
}

export interface WatermarkOutput {
  blob: Blob;
  previewBlob: Blob;
  filename: string;
  outputBytes: number;
}

function hexToRgbFraction(hex: string): { r: number; g: number; b: number } {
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

const MAX_WATERMARK_CANVAS_DIM = 3600;

export async function watermarkImageFile(
  file: File,
  options: WatermarkOptions,
): Promise<WatermarkOutput> {
  const check = await validateImageUpload(file);
  if (!check.ok) throw new Error(check.message);
  const label = options.text.trim();
  if (!label) throw new Error("Enter watermark text before exporting.");

  const decoded = await decodeImageForCanvas(file);
  const canvas = document.createElement("canvas");
  try {
    const scale = Math.min(
      1,
      MAX_WATERMARK_CANVAS_DIM / Math.max(1, decoded.width, decoded.height),
    );
    const outW = Math.max(1, Math.round(decoded.width * scale));
    const outH = Math.max(1, Math.round(decoded.height * scale));
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas context unavailable.");

    ctx.drawImage(decoded.source, 0, 0, outW, outH);

    const fontSize = Math.max(18, Math.round(Math.min(outW, outH) * 0.045));
    const { r, g, b } = hexToRgbFraction(options.colorHex);
    ctx.fillStyle = `rgba(${Math.round(r * 255)}, ${Math.round(g * 255)}, ${Math.round(b * 255)}, ${Math.min(0.8, Math.max(0.08, options.opacity))})`;
    ctx.font = `700 ${fontSize}px system-ui, -apple-system, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    const rad = (options.angleDeg * Math.PI) / 180;
    if (options.tiled) {
      const stepX = Math.max(220, ctx.measureText(label).width + 90);
      const stepY = Math.max(160, fontSize * 4);
      for (let y = -outH * 0.3; y < outH * 1.3; y += stepY) {
        for (let x = -outW * 0.3; x < outW * 1.3; x += stepX) {
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(rad);
          ctx.fillText(label.slice(0, 64), 0, 0);
          ctx.restore();
        }
      }
    } else {
      ctx.save();
      ctx.translate(outW / 2, outH / 2);
      ctx.rotate(rad);
      ctx.fillText(label.slice(0, 64), 0, 0);
      ctx.restore();
    }

    const blob = await canvasToBlob(canvas, "image/jpeg", 0.92);
    const stem = file.name.replace(/\.[^/.]+$/, "");
    return {
      blob,
      previewBlob: blob,
      filename: sanitizeDownloadFilename(`${stem}-watermarked`, "watermarked", "jpg"),
      outputBytes: blob.size,
    };
  } finally {
    canvas.width = 0;
    canvas.height = 0;
    decoded.release();
  }
}

export async function watermarkPdfFile(
  file: File,
  options: WatermarkOptions,
): Promise<WatermarkOutput> {
  const check = await validatePdfUpload(file);
  if (!check.ok) throw new Error(check.message);
  const label = options.text.trim();
  if (!label) throw new Error("Enter watermark text before exporting.");

  // Strip non-WinAnsi glyphs safely so StandardFonts.HelveticaBold never throws.
  const asciiSafe = label
    .replace(/[^\x20-\x7E]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 64);
  if (!asciiSafe) {
    throw new Error("PDF watermark text must include standard English letters or numbers.");
  }

  const { PDFDocument, StandardFonts, degrees, rgb } = await import("pdf-lib");
  const bytes = new Uint8Array(await file.arrayBuffer());
  let doc;
  try {
    doc = await PDFDocument.load(bytes);
  } catch (err) {
    throw new Error(formatFriendlyDocError(err, "pdf"));
  }
  const font = await doc.embedFont(StandardFonts.HelveticaBold);
  const { r, g, b } = hexToRgbFraction(options.colorHex);
  const opacity = Math.min(0.8, Math.max(0.08, options.opacity));
  const color = rgb(r, g, b);

  for (const page of doc.getPages()) {
    const { width, height } = page.getSize();
    const fontSize = Math.max(16, Math.min(34, Math.round(width * 0.042)));
    const textW = font.widthOfTextAtSize(asciiSafe, fontSize);

    if (options.tiled) {
      const stepX = Math.max(200, textW + 70);
      const stepY = 170;
      for (let y = 80; y < height; y += stepY) {
        for (let x = 40; x < width; x += stepX) {
          page.drawText(asciiSafe, {
            x,
            y,
            size: fontSize,
            font,
            color,
            opacity,
            rotate: degrees(options.angleDeg),
          });
        }
      }
    } else {
      page.drawText(asciiSafe, {
        x: Math.max(24, (width - textW * 0.7) / 2),
        y: height / 2,
        size: fontSize,
        font,
        color,
        opacity,
        rotate: degrees(options.angleDeg),
      });
    }
  }

  const outBytes = await doc.save();
  const blob = new Blob([new Uint8Array(outBytes)], { type: "application/pdf" });
  const stem = file.name.replace(/\.[^/.]+$/, "");
  return {
    blob,
    previewBlob: blob,
    filename: sanitizeDownloadFilename(`${stem}-watermarked`, "watermarked", "pdf"),
    outputBytes: blob.size,
  };
}
