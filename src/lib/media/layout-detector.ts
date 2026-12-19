import { withBasePath } from "@/lib/brand";
import type { PdfTextItemMeta } from "./pdf-layout";

export const LAYOUT_LABELS = ["text", "title", "list", "table", "figure"] as const;
export type LayoutRegionLabel = (typeof LAYOUT_LABELS)[number];

export interface LayoutRegion {
  label: LayoutRegionLabel;
  score: number;
  /** [x1, y1, x2, y2] in PDF/image pixels with origin at top-left */
  bbox: readonly [number, number, number, number];
}

export const DEFAULT_LAYOUT_MODEL_PATH =
  process.env.NEXT_PUBLIC_LAYOUT_MODEL_URL?.trim() ||
  withBasePath("/models/picodet_lcnet_x1_0_fgd_layout.onnx");

export function computeIou(
  a: readonly [number, number, number, number],
  b: readonly [number, number, number, number],
): number {
  const ix1 = Math.max(a[0], b[0]);
  const iy1 = Math.max(a[1], b[1]);
  const ix2 = Math.min(a[2], b[2]);
  const iy2 = Math.min(a[3], b[3]);
  const iw = Math.max(0, ix2 - ix1);
  const ih = Math.max(0, iy2 - iy1);
  const intersection = iw * ih;
  if (intersection <= 0) return 0;
  const areaA = Math.max(0, a[2] - a[0]) * Math.max(0, a[3] - a[1]);
  const areaB = Math.max(0, b[2] - b[0]) * Math.max(0, b[3] - b[1]);
  const union = areaA + areaB - intersection;
  return union > 0 ? intersection / union : 0;
}

export function nonMaxSuppression(
  regions: readonly LayoutRegion[],
  iouThreshold = 0.45,
): LayoutRegion[] {
  const sorted = [...regions].sort((a, b) => b.score - a.score);
  const kept: LayoutRegion[] = [];
  for (const candidate of sorted) {
    const overlaps = kept.some(
      (k) =>
        k.label === candidate.label &&
        computeIou(k.bbox, candidate.bbox) > iouThreshold,
    );
    if (!overlaps) kept.push(candidate);
  }
  return kept;
}

export function sortRegionsReadingOrder(
  regions: readonly LayoutRegion[],
): LayoutRegion[] {
  return [...regions].sort((a, b) => {
    const yDiff = a.bbox[1] - b.bbox[1];
    if (Math.abs(yDiff) > 12) return yDiff;
    return a.bbox[0] - b.bbox[0];
  });
}

/**
 * Reconstructs a rectangular string grid (rows x columns) from PDF text items
 * located inside a detected table bounding box.
 */
export function buildTableGridFromItems(
  items: readonly PdfTextItemMeta[],
): string[][] {
  const valid = items.filter((it) => it.str.trim().length > 0);
  if (valid.length === 0) return [];

  // Group into rows by Y coordinate
  const byY = [...valid].sort((a, b) => b.y - a.y || a.x - b.x);
  const rows: PdfTextItemMeta[][] = [];
  for (const item of byY) {
    const tol = Math.max(3, item.height * 0.45);
    const match = rows.find((r) => Math.abs(r[0]!.y - item.y) <= tol);
    if (match) match.push(item);
    else rows.push([item]);
  }

  // Cluster X start positions into column anchors
  const xAnchors: number[] = [];
  const allXs = valid.map((it) => it.x).sort((a, b) => a - b);
  for (const x of allXs) {
    const existing = xAnchors.find((ax) => Math.abs(ax - x) <= 24);
    if (existing === undefined) xAnchors.push(x);
  }

  const colCount = Math.max(1, xAnchors.length);
  return rows.map((row) => {
    const cells = Array.from({ length: colCount }, () => "");
    for (const item of [...row].sort((a, b) => a.x - b.x)) {
      let bestCol = 0;
      let bestDist = Number.POSITIVE_INFINITY;
      xAnchors.forEach((ax, idx) => {
        const d = Math.abs(ax - item.x);
        if (d < bestDist) {
          bestDist = d;
          bestCol = idx;
        }
      });
      cells[bestCol] = cells[bestCol]
        ? `${cells[bestCol]} ${item.str.trim()}`
        : item.str.trim();
    }
    return cells;
  });
}

let cachedSession: {
  release?: () => Promise<void>;
} | null = null;

/**
 * Lazy-loads onnxruntime-web with WebGPU preferred and WASM fallback.
 * Never makes third-party CDN calls — uses a self-hosted ONNX path.
 */
export async function checkLayoutModelAvailable(
  modelUrl = DEFAULT_LAYOUT_MODEL_PATH,
): Promise<boolean> {
  if (typeof fetch === "undefined") return false;
  try {
    const res = await fetch(modelUrl, { method: "HEAD" });
    return res.ok;
  } catch {
    return false;
  }
}

export async function createLayoutInferenceSession(
  modelUrl = DEFAULT_LAYOUT_MODEL_PATH,
) {
  const ort = await import("onnxruntime-web");
  const session = await ort.InferenceSession.create(modelUrl, {
    executionProviders: ["webgpu", "wasm"],
  });
  cachedSession = session;
  return { ort, session };
}

export async function releaseLayoutSession(): Promise<void> {
  if (!cachedSession) return;
  try {
    await cachedSession.release?.();
  } catch {
    // Ignore teardown errors.
  }
  cachedSession = null;
}
