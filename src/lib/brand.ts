const ENV_SITE_URL = process.env.NEXT_PUBLIC_SITE_URL?.trim();

export const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH ?? "")
  .trim()
  .replace(/\/+$/, "");

/**
 * Prefixes root-relative static asset paths (images, PDF worker, manifest)
 * with NEXT_PUBLIC_BASE_PATH when hosted under a subpath like GitHub Pages,
 * while remaining an empty prefix at root (/).
 */
export function withBasePath(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${BASE_PATH}${normalized}`;
}

/**
 * Builds an absolute URL using BRAND.url without double slashes or trailing
 * slash duplication (works for both root custom domains and /docly subpath).
 */
export function absoluteUrl(path = "/"): string {
  const base = BRAND.url.replace(/\/+$/, "");
  if (!path || path === "/") return base;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${base}${normalized}`;
}

/**
 * Central brand configuration for Docly.
 * Change `name`, `motto`, or set `NEXT_PUBLIC_SITE_URL` and
 * `NEXT_PUBLIC_CONTACT_EMAIL` when connecting a live custom domain.
 */
export const BRAND = {
  name: "Docly",
  slug: "docly",
  motto: "Documents, sorted.",
  tagline: "Free PDF, Photo & Pakistan Tax Tools",
  heroSubline:
    "Fix photos, PDFs and forms in seconds. Your files never leave your device.",
  description:
    "Docly — Documents, sorted. Free browser-local PDF editor, Word & JPG converter, exact-KB photo resizer, CNIC print maker & Pakistan tax tools.",
  /**
   * Derived strictly from NEXT_PUBLIC_SITE_URL with a clearly marked
   * placeholder fallback until a custom domain is connected.
   */
  url: (ENV_SITE_URL && ENV_SITE_URL.length > 0
    ? ENV_SITE_URL
    : "https://your-docly-domain.example"
  ).replace(/\/+$/, ""),
  isPlaceholderDomain: !ENV_SITE_URL,
  email:
    process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() ||
    "hello@your-docly-domain.example",
  /**
   * Optional JazzCash / Easypaisa / Raast / Ko-fi support page URL.
   * Leave unset until a real https:// URL is provided.
   */
  supportUrl: /^https:\/\/\S+$/i.test(
    process.env.NEXT_PUBLIC_SUPPORT_URL?.trim() ?? "",
  )
    ? (process.env.NEXT_PUBLIC_SUPPORT_URL?.trim() ?? "")
    : "",
  /**
   * Optional WhatsApp channel URL for budget/form updates.
   * Leave unset until a real https:// URL is provided.
   */
  whatsappChannelUrl: /^https:\/\/\S+$/i.test(
    process.env.NEXT_PUBLIC_WHATSAPP_CHANNEL_URL?.trim() ?? "",
  )
    ? (process.env.NEXT_PUBLIC_WHATSAPP_CHANNEL_URL?.trim() ?? "")
    : "",
  authorName: process.env.NEXT_PUBLIC_AUTHOR_NAME?.trim() || "Zubair",
  authorLocation: "CS student in Islamabad",
  authorBio:
    process.env.NEXT_PUBLIC_AUTHOR_BIO?.trim() ||
    "TODO: Add your short bio here (or set NEXT_PUBLIC_AUTHOR_BIO).",
  themeStorageKey: "docly-theme",
  presetStoragePrefix: "docly-preset:",
} as const;
