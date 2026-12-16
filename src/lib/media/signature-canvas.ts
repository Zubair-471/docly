import { canvasToBlob, decodeImageForCanvas } from "./canvas-utils";
import { validateImageUpload } from "./file-security";

export type SignaturePresetId = "fpsc-nts" | "standard-form" | "hd-stamp";
export type SignatureInkColor = "original" | "black" | "blue";

export interface SignaturePreset {
  id: SignaturePresetId;
  label: string;
  sizeLabel: string;
  widthPx: number;
  heightPx: number;
}

export const SIGNATURE_PRESETS: readonly SignaturePreset[] = [
  {
    id: "fpsc-nts",
    label: "FPSC / PPSC / NTS Form",
    sizeLabel: "200 × 60 px",
    widthPx: 200,
    heightPx: 60,
  },
  {
    id: "standard-form",
    label: "Standard Online Form",
    sizeLabel: "300 × 100 px",
    widthPx: 300,
    heightPx: 100,
  },
  {
    id: "hd-stamp",
    label: "High-Res Stamp / Signature",
    sizeLabel: "480 × 160 px",
    widthPx: 480,
    heightPx: 160,
  },
] as const;

export interface SignatureCleanOptions {
  source: File | HTMLCanvasElement;
  presetId: SignaturePresetId;
  threshold: number; // 110..245 luminance cutoff for background removal
  transparentBg: boolean;
  inkColor: SignatureInkColor;
  targetKb: number;
}

export interface SignatureResult {
  blob: Blob;
  width: number;
  height: number;
  filename: string;
  outputBytes: number;
}

export async function processSignatureOutput(
  options: SignatureCleanOptions,
): Promise<SignatureResult> {
  const preset =
    SIGNATURE_PRESETS.find((p) => p.id === options.presetId) ??
    SIGNATURE_PRESETS[1]!;

  let srcCanvas: HTMLCanvasElement;
  if (options.source instanceof File) {
    const check = await validateImageUpload(options.source);
    if (!check.ok) {
      throw new Error(check.message);
    }
    const decoded = await decodeImageForCanvas(options.source);
    try {
      const maxWork = 1200;
      const scale = Math.min(1, maxWork / Math.max(decoded.width, decoded.height));
      srcCanvas = document.createElement("canvas");
      srcCanvas.width = Math.max(1, Math.round(decoded.width * scale));
      srcCanvas.height = Math.max(1, Math.round(decoded.height * scale));
      const sCtx = srcCanvas.getContext("2d");
      if (!sCtx) throw new Error("Canvas context unavailable.");
      sCtx.drawImage(decoded.source, 0, 0, srcCanvas.width, srcCanvas.height);
    } finally {
      decoded.release();
    }
  } else {
    srcCanvas = options.source;
  }

  const sCtx = srcCanvas.getContext("2d");
  if (!sCtx) throw new Error("Canvas context unavailable.");
  const { width: w, height: h } = srcCanvas;
  const imgData = sCtx.getImageData(0, 0, w, h);
  const data = imgData.data;

  let minX = w;
  let minY = h;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      const idx = (y * w + x) * 4;
      const r = data[idx] ?? 255;
      const g = data[idx + 1] ?? 255;
      const b = data[idx + 2] ?? 255;
      const a = data[idx + 3] ?? 255;

      if (a < 25) {
        data[idx + 3] = 0;
        continue;
      }

      const luma = 0.299 * r + 0.587 * g + 0.114 * b;
      if (luma >= options.threshold) {
        data[idx + 3] = 0;
        continue;
      }

      // Ink pixel detected
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;

      const darkness = Math.min(
        255,
        Math.round(((options.threshold - luma) / Math.max(1, options.threshold)) * 255 * 1.45),
      );
      if (options.inkColor === "black") {
        data[idx] = 15;
        data[idx + 1] = 23;
        data[idx + 2] = 42;
      } else if (options.inkColor === "blue") {
        data[idx] = 29;
        data[idx + 1] = 78;
        data[idx + 2] = 216;
      }
      data[idx + 3] = Math.max(120, Math.min(255, Math.max(darkness, a)));
    }
  }

  sCtx.putImageData(imgData, 0, 0);

  if (maxX < minX || maxY < minY) {
    throw new Error(
      "No signature ink detected. Try drawing thicker or raising the paper threshold.",
    );
  }

  const outCanvas = document.createElement("canvas");
  outCanvas.width = preset.widthPx;
  outCanvas.height = preset.heightPx;
  const oCtx = outCanvas.getContext("2d");
  if (!oCtx) throw new Error("Canvas context unavailable.");

  if (!options.transparentBg) {
    oCtx.fillStyle = "#ffffff";
    oCtx.fillRect(0, 0, preset.widthPx, preset.heightPx);
  }

  const cropW = maxX - minX + 1;
  const cropH = maxY - minY + 1;
  const padX = preset.widthPx * 0.08;
  const padY = preset.heightPx * 0.1;
  const availW = preset.widthPx - padX * 2;
  const availH = preset.heightPx - padY * 2;
  const drawScale = Math.min(availW / cropW, availH / cropH);
  const drawW = cropW * drawScale;
  const drawH = cropH * drawScale;
  const dx = (preset.widthPx - drawW) / 2;
  const dy = (preset.heightPx - drawH) / 2;

  oCtx.drawImage(srcCanvas, minX, minY, cropW, cropH, dx, dy, drawW, drawH);

  const targetBytes = Math.max(5, options.targetKb) * 1024;
  if (options.transparentBg) {
    const blob = await canvasToBlob(outCanvas, "image/png");
    return {
      blob,
      width: preset.widthPx,
      height: preset.heightPx,
      filename: `signature-${preset.id}-fixmydocs.png`,
      outputBytes: blob.size,
    };
  }

  // Try JPEG quality sweep if requested KB target
  let bestBlob = await canvasToBlob(outCanvas, "image/jpeg", 0.92);
  if (bestBlob.size > targetBytes) {
    for (const q of [0.8, 0.65, 0.5, 0.35]) {
      const candidate = await canvasToBlob(outCanvas, "image/jpeg", q);
      bestBlob = candidate;
      if (candidate.size <= targetBytes) break;
    }
  }

  return {
    blob: bestBlob,
    width: preset.widthPx,
    height: preset.heightPx,
    filename: `signature-${preset.id}-fixmydocs.jpg`,
    outputBytes: bestBlob.size,
  };
}
