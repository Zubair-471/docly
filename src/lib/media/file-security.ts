export const MAX_IMAGE_FILE_BYTES = 40 * 1024 * 1024; // 40 MiB
export const MAX_PDF_FILE_BYTES = 100 * 1024 * 1024; // 100 MiB
export const MAX_PDF_BATCH_FILES = 25;

export type ValidatedImageMime = "image/jpeg" | "image/png" | "image/webp";

export type FileSecurityResult<T extends string> =
  | { ok: true; mimeType: T }
  | { ok: false; message: string };

function readAscii(bytes: Uint8Array, start: number, len: number): string {
  let s = "";
  for (let i = start; i < start + len && i < bytes.length; i += 1) {
    const b = bytes[i];
    if (b === undefined) break;
    s += String.fromCharCode(b);
  }
  return s;
}

/**
 * Strips directory traversal, control chars, and unsafe characters from output filenames.
 */
export function sanitizeDownloadFilename(
  rawName: string,
  fallbackBase: string,
  extension: string,
): string {
  const leaf = rawName.split(/[\\/]/).pop() ?? rawName;
  const dotIndex = leaf.lastIndexOf(".");
  const rawBase = dotIndex > 0 ? leaf.slice(0, dotIndex) : leaf;
  const cleaned = rawBase
    .replace(/[^a-zA-Z0-9._-]+/g, "-")
    .replace(/^[.-]+|[.-]+$/g, "")
    .slice(0, 64);

  const safeExt = extension.replace(/[^a-zA-Z0-9]/g, "") || "bin";
  return `${cleaned || fallbackBase}.${safeExt}`;
}

export async function validateImageUpload(
  file: File,
): Promise<FileSecurityResult<ValidatedImageMime>> {
  if (file.size <= 0) {
    return {
      ok: false,
      message: `"${file.name}" is empty (0 bytes).`,
    };
  }
  if (file.size > MAX_IMAGE_FILE_BYTES) {
    return {
      ok: false,
      message: `"${file.name}" exceeds the 40 MB browser memory safety limit.`,
    };
  }

  const lowerName = file.name.toLowerCase();
  const lowerMime = file.type.toLowerCase();
  if (lowerName.endsWith(".svg") || lowerMime.includes("svg")) {
    return {
      ok: false,
      message:
        "SVG files are blocked for security reasons. Please upload a JPEG, PNG, or WebP photo.",
    };
  }

  if (
    lowerName.endsWith(".heic") ||
    lowerName.endsWith(".heif") ||
    lowerMime.includes("heic") ||
    lowerMime.includes("heif")
  ) {
    return {
      ok: false,
      message:
        "iPhone HEIC/HEIF photos are not supported directly in this browser. Please export or share the photo as JPG/PNG (or change iPhone Camera → Formats → Most Compatible) and try again.",
    };
  }

  let bytes: Uint8Array;
  try {
    bytes = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  } catch {
    return {
      ok: false,
      message: `Unable to read "${file.name}".`,
    };
  }

  // JPEG: FF D8 FF
  if (
    bytes.length >= 3 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff
  ) {
    return { ok: true, mimeType: "image/jpeg" };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return { ok: true, mimeType: "image/png" };
  }

  // WebP: RIFF....WEBP
  if (
    bytes.length >= 12 &&
    readAscii(bytes, 0, 4) === "RIFF" &&
    readAscii(bytes, 8, 4) === "WEBP"
  ) {
    return { ok: true, mimeType: "image/webp" };
  }

  // HEIC / HEIF ISO BMFF container (ftyp + heic/heix/hevc/hevx/mif1/msf1)
  if (bytes.length >= 12 && readAscii(bytes, 4, 4) === "ftyp") {
    const brand = readAscii(bytes, 8, 4).toLowerCase();
    if (["heic", "heix", "hevc", "hevx", "mif1", "msf1"].includes(brand)) {
      return {
        ok: false,
        message:
          "iPhone HEIC/HEIF photos are not supported directly in this browser. Please export or share the photo as JPG/PNG and try again.",
      };
    }
  }

  return {
    ok: false,
    message: `"${file.name}" is not a valid JPEG, PNG, or WebP image (file signature mismatch).`,
  };
}

export async function validatePdfUpload(
  file: File,
): Promise<FileSecurityResult<"application/pdf">> {
  if (file.size <= 0) {
    return {
      ok: false,
      message: `"${file.name}" is empty (0 bytes).`,
    };
  }
  if (file.size > MAX_PDF_FILE_BYTES) {
    return {
      ok: false,
      message: `"${file.name}" exceeds the 100 MB browser PDF safety limit.`,
    };
  }

  let bytes: Uint8Array;
  try {
    bytes = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  } catch {
    return {
      ok: false,
      message: `Unable to read "${file.name}".`,
    };
  }

  // Allow optional leading whitespace/BOM before %PDF-
  const headerText = readAscii(bytes, 0, 16);
  if (!headerText.includes("%PDF-")) {
    return {
      ok: false,
      message: `"${file.name}" does not have a valid PDF signature (%PDF-).`,
    };
  }

  return { ok: true, mimeType: "application/pdf" };
}
