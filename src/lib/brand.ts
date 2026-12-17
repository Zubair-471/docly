const ENV_SITE_URL = process.env.NEXT_PUBLIC_SITE_URL?.trim();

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
    "Fix photos, PDFs and forms in seconds. Your files never leave your phone.",
  description:
    "Docly — Documents, sorted. Free 100% browser-local PDF editor, PDF to Word & JPG converter, exact-KB photo resizer, CNIC A4 print maker, and Pakistan tax & electricity bill calculators.",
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
  authorName: "Zubair",
  authorLocation: "CS student in Islamabad",
  themeStorageKey: "docly-theme",
  presetStoragePrefix: "docly-preset:",
} as const;
