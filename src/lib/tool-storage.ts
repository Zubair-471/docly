import { BRAND } from "./brand";

/**
 * Safely reads last-used settings for a Docly tool from localStorage.
 * Always falls back cleanly in private browsing or SSR.
 */
export function readToolPrefs<T extends Record<string, unknown>>(
  toolId: string,
  fallback: T,
): T {
  try {
    if (typeof window === "undefined") return fallback;
    const raw = window.localStorage.getItem(
      `${BRAND.presetStoragePrefix}${toolId}`,
    );
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<T> | null;
    if (!parsed || typeof parsed !== "object") return fallback;
    return { ...fallback, ...parsed };
  } catch {
    return fallback;
  }
}

export function saveToolPrefs<T extends Record<string, unknown>>(
  toolId: string,
  prefs: T,
): void {
  try {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(
      `${BRAND.presetStoragePrefix}${toolId}`,
      JSON.stringify(prefs),
    );
  } catch {
    // Ignore storage quota or private-mode restrictions.
  }
}

/**
 * Translates raw pdf-lib, pdfjs, or JSZip exceptions into clear user guidance.
 */
export function formatFriendlyDocError(
  err: unknown,
  kind: "pdf" | "docx" | "image" = "pdf",
): string {
  const raw = err instanceof Error ? err.message : "";
  const lower = raw.toLowerCase();

  if (
    lower.includes("password") ||
    lower.includes("encrypted") ||
    lower.includes("need a password")
  ) {
    return "This PDF is password-protected. Unlock or remove its password first, then try again.";
  }

  if (kind === "docx") {
    if (
      lower.includes("corrupted zip") ||
      lower.includes("end of central directory") ||
      lower.includes("can't find") ||
      lower.includes("not a zip")
    ) {
      return "Could not read this Word (.docx) file. Make sure it is saved as a valid .docx document (not old .doc or a renamed file).";
    }
    return raw || "Could not convert this Word (.docx) file. Please verify the file and try again.";
  }

  if (kind === "pdf") {
    if (
      lower.includes("failed to parse") ||
      lower.includes("invalid pdf") ||
      lower.includes("no pdf header") ||
      lower.includes("xref")
    ) {
      return "Could not open this PDF. It may be corrupted or not a standard PDF file—try re-saving or printing it as a fresh PDF.";
    }
    return raw || "Could not process this PDF file. Please verify it is not damaged or encrypted.";
  }

  return raw || "Could not decode this image. Please try another JPG, PNG, or WebP photo.";
}
