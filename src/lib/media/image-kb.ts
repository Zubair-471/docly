import { sanitizeDownloadFilename } from "@/lib/media/file-security";

export type CompressorFormat = "image/jpeg" | "image/webp";

export interface CompressionResult {
  blob: Blob;
  filename: string;
  mimeType: CompressorFormat;
  width: number;
  height: number;
  originalBytes: number;
  outputBytes: number;
  targetHit: boolean;
}

export function buildCompressedFilename(
  originalName: string,
  mimeType: CompressorFormat,
): string {
  return sanitizeDownloadFilename(
    originalName,
    "compressed",
    mimeType === "image/webp" ? "webp" : "jpg",
  ).replace(/(\.[a-z0-9]+)$/i, "-fixmydocs$1");
}

async function decodeImage(file: Blob): Promise<{
  source: CanvasImageSource;
  width: number;
  height: number;
  release: () => void;
}> {
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file);
      return {
        source: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        release: () => bitmap.close(),
      };
    } catch {
      // Fall back to HTMLImageElement.
    }
  }

  const url = URL.createObjectURL(file);
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      resolve({
        source: img,
        width: img.naturalWidth,
        height: img.naturalHeight,
        release: () => URL.revokeObjectURL(url),
      });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not decode the selected image."));
    };
    img.src = url;
  });
}

function encodeCanvas(
  canvas: HTMLCanvasElement,
  mimeType: CompressorFormat,
  quality: number,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error(`Failed to encode image as ${mimeType}.`));
          return;
        }
        resolve(blob);
      },
      mimeType,
      quality,
    );
  });
}

/**
 * Compresses an image locally to fit under `targetKb`, adjusting JPEG/WebP quality
 * via binary search and stepping down pixel dimensions when very small KB targets demand it.
 */
export async function compressImageToTargetKb(params: {
  file: File;
  targetKb: number;
  format: CompressorFormat;
  maxDimension: number;
}): Promise<CompressionResult> {
  const { file, targetKb, format, maxDimension } = params;
  const targetBytes = Math.max(5, targetKb) * 1024;
  const decoded = await decodeImage(file);

  try {
    const longEdge = Math.max(decoded.width, decoded.height);
    const initialScale =
      maxDimension > 0 && longEdge > maxDimension ? maxDimension / longEdge : 1;

    let currentWidth = Math.max(1, Math.round(decoded.width * initialScale));
    let currentHeight = Math.max(1, Math.round(decoded.height * initialScale));

    let bestBlob: Blob | null = null;
    let bestWidth = currentWidth;
    let bestHeight = currentHeight;

    for (let dimPass = 0; dimPass < 6; dimPass += 1) {
      const canvas = document.createElement("canvas");
      canvas.width = currentWidth;
      canvas.height = currentHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("2D canvas context is unavailable.");
      }

      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, currentWidth, currentHeight);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(decoded.source, 0, 0, currentWidth, currentHeight);

      // Binary search quality between 0.35 and 0.94 at current resolution.
      let low = 0.35;
      let high = 0.94;
      let passBest: Blob | null = null;

      for (let qPass = 0; qPass < 6; qPass += 1) {
        const mid = Number(((low + high) / 2).toFixed(2));
        const candidate = await encodeCanvas(canvas, format, mid);

        if (candidate.size <= targetBytes) {
          passBest = candidate;
          low = mid;
        } else {
          high = mid;
          if (!passBest || candidate.size < passBest.size) {
            passBest = candidate;
          }
        }
      }

      if (passBest) {
        if (!bestBlob || passBest.size < bestBlob.size || passBest.size <= targetBytes) {
          bestBlob = passBest;
          bestWidth = currentWidth;
          bestHeight = currentHeight;
        }
        if (passBest.size <= targetBytes) {
          break;
        }
      }

      // Still over budget: scale dimensions down by 20% and retry.
      const nextMax = Math.max(currentWidth, currentHeight);
      if (nextMax <= 140) {
        break;
      }
      currentWidth = Math.max(80, Math.round(currentWidth * 0.8));
      currentHeight = Math.max(80, Math.round(currentHeight * 0.8));
    }

    if (!bestBlob) {
      throw new Error("Failed to compress image.");
    }

    const actualMime: CompressorFormat =
      bestBlob.type === "image/webp" ? "image/webp" : "image/jpeg";

    return {
      blob: bestBlob,
      filename: buildCompressedFilename(file.name, actualMime),
      mimeType: actualMime,
      width: bestWidth,
      height: bestHeight,
      originalBytes: file.size,
      outputBytes: bestBlob.size,
      targetHit: bestBlob.size <= targetBytes,
    };
  } finally {
    decoded.release();
  }
}
