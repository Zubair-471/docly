import { canvasToBlob, decodeImageForCanvas } from "./canvas-utils";

export type PassportPresetId =
  | "pk-passport"
  | "pk-fpsc"
  | "us-visa"
  | "uk-schengen";

export interface PassportPreset {
  id: PassportPresetId;
  label: string;
  sizeLabel: string;
  widthPx: number;
  heightPx: number;
  defaultBg: string;
}

export const PASSPORT_PRESETS: readonly PassportPreset[] = [
  {
    id: "pk-passport",
    label: "Pakistan Passport / CNIC",
    sizeLabel: "35 × 45 mm (413 × 531 px)",
    widthPx: 413,
    heightPx: 531,
    defaultBg: "#ffffff",
  },
  {
    id: "pk-fpsc",
    label: "FPSC / PPSC / NTS Job Form",
    sizeLabel: "Square (300 × 300 px)",
    widthPx: 300,
    heightPx: 300,
    defaultBg: "#dbeafe",
  },
  {
    id: "us-visa",
    label: "US Visa (2 × 2 inch)",
    sizeLabel: "51 × 51 mm (600 × 600 px)",
    widthPx: 600,
    heightPx: 600,
    defaultBg: "#ffffff",
  },
  {
    id: "uk-schengen",
    label: "UK / Schengen Visa",
    sizeLabel: "35 × 45 mm (413 × 531 px)",
    widthPx: 413,
    heightPx: 531,
    defaultBg: "#f8fafc",
  },
] as const;

export interface PassportRenderOptions {
  presetId: PassportPresetId;
  backgroundColor: string;
  focalX: number;
  focalY: number;
  zoom: number;
  brightness: number;
  quality: number;
}

export function getPassportPreset(id: PassportPresetId): PassportPreset {
  return (
    PASSPORT_PRESETS.find((preset) => preset.id === id) ?? PASSPORT_PRESETS[0]!
  );
}

export function computeZoomedCoverCrop(params: {
  srcWidth: number;
  srcHeight: number;
  dstWidth: number;
  dstHeight: number;
  focalX: number;
  focalY: number;
  zoom: number;
}): { sx: number; sy: number; sw: number; sh: number } {
  const { srcWidth, srcHeight, dstWidth, dstHeight, focalX, focalY, zoom } =
    params;
  const safeZoom = Math.min(2.5, Math.max(1, zoom));
  const fx = Math.min(1, Math.max(0, focalX));
  const fy = Math.min(1, Math.max(0, focalY));

  const targetRatio = dstWidth / dstHeight;
  const srcRatio = srcWidth / srcHeight;

  let baseW = srcWidth;
  let baseH = srcHeight;

  if (srcRatio > targetRatio) {
    baseW = srcHeight * targetRatio;
  } else {
    baseH = srcWidth / targetRatio;
  }

  const sw = Math.max(1, Math.round(baseW / safeZoom));
  const sh = Math.max(1, Math.round(baseH / safeZoom));
  const maxX = Math.max(0, srcWidth - sw);
  const maxY = Math.max(0, srcHeight - sh);

  return {
    sx: Math.round(maxX * fx),
    sy: Math.round(maxY * fy),
    sw,
    sh,
  };
}

export async function renderPassportPhoto(
  file: Blob,
  options: PassportRenderOptions,
): Promise<{ blob: Blob; width: number; height: number }> {
  const preset = getPassportPreset(options.presetId);
  const decoded = await decodeImageForCanvas(file);

  try {
    const canvas = document.createElement("canvas");
    canvas.width = preset.widthPx;
    canvas.height = preset.heightPx;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("2D canvas context is unavailable.");
    }

    ctx.fillStyle = options.backgroundColor || preset.defaultBg;
    ctx.fillRect(0, 0, preset.widthPx, preset.heightPx);

    const crop = computeZoomedCoverCrop({
      srcWidth: decoded.width,
      srcHeight: decoded.height,
      dstWidth: preset.widthPx,
      dstHeight: preset.heightPx,
      focalX: options.focalX,
      focalY: options.focalY,
      zoom: options.zoom,
    });

    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    if ("filter" in ctx && options.brightness !== 1) {
      ctx.filter = `brightness(${options.brightness.toFixed(2)})`;
    }
    ctx.drawImage(
      decoded.source,
      crop.sx,
      crop.sy,
      crop.sw,
      crop.sh,
      0,
      0,
      preset.widthPx,
      preset.heightPx,
    );
    ctx.restore();

    const blob = await canvasToBlob(canvas, "image/jpeg", options.quality);
    return {
      blob,
      width: preset.widthPx,
      height: preset.heightPx,
    };
  } finally {
    decoded.release();
  }
}

/**
 * Generates an A4 (2480 x 3508 px at 300 DPI) printable sheet containing 6 or 8 copies.
 */
export async function renderA4PrintSheet(
  singlePhotoBlob: Blob,
  copies: 6 | 8,
): Promise<{ blob: Blob; width: number; height: number }> {
  const A4_WIDTH = 2480;
  const A4_HEIGHT = 3508;
  const decoded = await decodeImageForCanvas(singlePhotoBlob);

  try {
    const canvas = document.createElement("canvas");
    canvas.width = A4_WIDTH;
    canvas.height = A4_HEIGHT;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("2D canvas context is unavailable.");
    }

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, A4_WIDTH, A4_HEIGHT);

    const cols = copies === 8 ? 4 : 3;
    const rows = 2;
    const marginX = 160;
    const marginY = 240;
    const gapX = 90;
    const gapY = 120;

    const maxCellW = Math.floor((A4_WIDTH - marginX * 2 - gapX * (cols - 1)) / cols);
    const maxCellH = Math.floor((A4_HEIGHT - marginY * 2 - gapY * (rows - 1)) / rows);
    const scale = Math.min(maxCellW / decoded.width, maxCellH / decoded.height, 1.35);
    const drawW = Math.round(decoded.width * scale);
    const drawH = Math.round(decoded.height * scale);

    const totalGridW = cols * drawW + (cols - 1) * gapX;
    const totalGridH = rows * drawH + (rows - 1) * gapY;
    const startX = Math.round((A4_WIDTH - totalGridW) / 2);
    const startY = Math.round((A4_HEIGHT - totalGridH) / 2);

    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 3;

    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const x = startX + c * (drawW + gapX);
        const y = startY + r * (drawH + gapY);
        ctx.drawImage(decoded.source, x, y, drawW, drawH);
        ctx.strokeRect(x, y, drawW, drawH);
      }
    }

    const blob = await canvasToBlob(canvas, "image/jpeg", 0.94);
    return {
      blob,
      width: A4_WIDTH,
      height: A4_HEIGHT,
    };
  } finally {
    decoded.release();
  }
}
