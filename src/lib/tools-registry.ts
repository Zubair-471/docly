export type ThemeMode = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

export type ToolCategory = "photo-pdf" | "finance";

export interface ToolDefinition {
  id: string;
  href: string;
  title: string;
  shortTitle: string;
  description: string;
  category: ToolCategory;
  badge: string;
  keywords: readonly string[];
}

export const SITE_CONFIG = {
  name: "FixMyDocs",
  tagline: "Free Online PDF, Word, Photo & Finance Tools",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "https://fixmydocs.pk").replace(
    /\/+$/,
    "",
  ),
  description:
    "Free 100% browser-local PDF Editor, PDF to Word & JPG Converter, PDF Compressor, CNIC/Passport Photo Maker, Exact-KB Image Resizer, and Pakistan FBR Tax, Electricity Bill, Zakat & EMI Calculators.",
} as const;

export const TOOLS_REGISTRY: readonly ToolDefinition[] = [
  {
    id: "passport-photo",
    href: "/tools/passport-photo",
    title: "Passport, CNIC & Visa Photo Maker",
    shortTitle: "Passport & Form Photo",
    description:
      "Crop to NADRA/Passport, FPSC/PPSC, US Visa, or UK/Schengen sizes and export a single photo or printable A4 sheet.",
    category: "photo-pdf",
    badge: "A4 Print Sheet",
    keywords: [
      "passport",
      "cnic",
      "nadra",
      "fpsc",
      "ppsc",
      "nts",
      "visa",
      "photo",
      "a4",
    ],
  },
  {
    id: "image-compressor",
    href: "/tools/image-compressor",
    title: "Exact-KB Image Compressor & Resizer",
    shortTitle: "KB Image Compressor",
    description:
      "Compress photos to hit exact 15 KB, 20 KB, 50 KB, or 100 KB limits required by job, admission, and government forms.",
    category: "photo-pdf",
    badge: "Exact KB Target",
    keywords: [
      "compress",
      "kb",
      "resize",
      "20kb",
      "50kb",
      "100kb",
      "jpeg",
      "webp",
      "form",
    ],
  },
  {
    id: "pdf-tools",
    href: "/tools/pdf-tools",
    title: "Client-Side PDF Merge & Split Toolkit",
    shortTitle: "PDF Merge & Split",
    description:
      "Convert scanned photos to PDF, merge multiple PDF documents, or extract specific page ranges locally in your browser.",
    category: "photo-pdf",
    badge: "100% Private",
    keywords: ["pdf", "merge", "split", "jpg to pdf", "extract", "pages"],
  },
  {
    id: "pdf-editor",
    href: "/tools/pdf-editor",
    title: "PDF Editor, Sign & Annotate Tool",
    shortTitle: "Edit & Sign PDF",
    description:
      "Add text boxes, place PNG/JPEG signature stamps, tick checkboxes, whiteout numbers, rotate, and delete PDF pages offline.",
    category: "photo-pdf",
    badge: "Sign & Redact",
    keywords: [
      "pdf edit",
      "edit pdf",
      "sign pdf",
      "annotate",
      "redact",
      "rotate pdf",
      "fill form",
    ],
  },
  {
    id: "document-converter",
    href: "/tools/document-converter",
    title: "PDF to Word, JPG & Document Converter",
    shortTitle: "PDF ↔ Word & Converters",
    description:
      "Convert PDF to Word (.docx), Text, Markdown, or JPG/PNG images, Word (.docx) to PDF/HTML, and batch convert JPG ↔ PNG ↔ WebP.",
    category: "photo-pdf",
    badge: "All-in-One",
    keywords: [
      "pdf to word",
      "word to pdf",
      "docx",
      "pdf to jpg",
      "pdf to png",
      "pdf to text",
      "converter",
      "webp",
    ],
  },
  {
    id: "pdf-compressor",
    href: "/tools/pdf-compressor",
    title: "PDF Size Compressor (Under 1 MB / 2 MB)",
    shortTitle: "Compress PDF Size",
    description:
      "Shrink scanned PDFs, degrees, and multi-page forms for HEC, NTS, scholarship, and visa portal file size limits.",
    category: "photo-pdf",
    badge: "Shrink PDF",
    keywords: ["compress pdf", "reduce pdf size", "shrink pdf", "hec", "1mb"],
  },
  {
    id: "cnic-print",
    href: "/tools/cnic-print",
    title: "CNIC & ID Card Front/Back A4 Print Maker",
    shortTitle: "CNIC A4 Print Maker",
    description:
      "Align CNIC or ID card front and back at exact 85.6 × 54 mm size on a 300 DPI A4 sheet or PDF with optional privacy watermark.",
    category: "photo-pdf",
    badge: "Exact ID Size",
    keywords: ["cnic", "id card", "front back", "a4 print", "nadra", "copy"],
  },
  {
    id: "signature-maker",
    href: "/tools/signature-maker",
    title: "Signature Cleaner & Form Resizer",
    shortTitle: "Signature & Stamp Tool",
    description:
      "Draw or upload a signature photo, remove grey paper shadows for crisp white or transparent PNG, and resize under 20 KB.",
    category: "photo-pdf",
    badge: "Transparent PNG",
    keywords: ["signature", "sign", "stamp", "transparent", "fpsc", "20kb"],
  },
  {
    id: "watermark-qr",
    href: "/tools/watermark-qr",
    title: "Document Watermark & QR Poster Maker",
    shortTitle: "Watermark & QR Code",
    description:
      "Stamp protective diagonal watermarks on CNIC images or PDFs, and create printable QR cards for WhatsApp, Wi-Fi, or URLs.",
    category: "photo-pdf",
    badge: "Protect & Share",
    keywords: ["watermark", "qr code", "whatsapp qr", "wifi qr", "protect"],
  },
  {
    id: "tax-calculator",
    href: "/tools/tax-calculator",
    title: "Pakistan Salary & Freelancer Tax Calculator",
    shortTitle: "FBR Tax Calculator",
    description:
      "Estimate monthly and annual FBR income tax for salaried individuals plus 0.25% PSEB vs 1% freelancer export tax.",
    category: "finance",
    badge: "FY 2025–26",
    keywords: [
      "fbr",
      "tax",
      "salary",
      "freelancer",
      "pseb",
      "pakistan",
      "income",
    ],
  },
  {
    id: "electricity-bill",
    href: "/tools/electricity-bill",
    title: "Pakistan Electricity Bill Estimator",
    shortTitle: "Electricity Bill Estimator",
    description:
      "Estimate residential LESCO, KE, IESCO, MEPCO & FESCO bills by units consumed across protected and unprotected slabs.",
    category: "finance",
    badge: "Slab Breakdown",
    keywords: [
      "electricity",
      "bill",
      "wapda",
      "lesco",
      "ke",
      "iesco",
      "mepco",
      "units",
      "slab",
    ],
  },
  {
    id: "finance-calculators",
    href: "/tools/finance-calculators",
    title: "Zakat, PTA Mobile Tax & Loan EMI Calculators",
    shortTitle: "Zakat, PTA & EMI Tools",
    description:
      "Calculate annual 2.5% Zakat with Nisab check, estimate PTA mobile registration duty tiers, and plan monthly loan/car EMIs.",
    category: "finance",
    badge: "3-in-1 Finance",
    keywords: ["zakat", "nisab", "pta", "mobile", "imei", "loan", "emi", "car"],
  },
] as const;
