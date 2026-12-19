import { BRAND } from "./brand";
import { DEFAULT_TAX_YEAR, getTaxYearConfig } from "./calculators/pk-tax";

const ACTIVE_TAX_YEAR_LABEL = getTaxYearConfig(DEFAULT_TAX_YEAR).fiscalYear;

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
  lastUpdated: string;
  workflowSteps: readonly [string, string, string];
  privacyLabel: string;
  keywords: readonly string[];
}

export const SITE_CONFIG = {
  name: BRAND.name,
  motto: BRAND.motto,
  tagline: BRAND.tagline,
  url: BRAND.url,
  email: BRAND.email,
  description: BRAND.description,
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
    lastUpdated: "2026-12-18",
    workflowSteps: ["Add photo", "Crop & align", "Download sheet"],
    privacyLabel: "Photos stay on your device",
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
    lastUpdated: "2026-12-18",
    workflowSteps: ["Add image", "Pick KB target", "Download file"],
    privacyLabel: "Images stay on your device",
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
    lastUpdated: "2026-12-18",
    workflowSteps: ["Add files", "Order or split", "Save PDF"],
    privacyLabel: "PDFs stay on your device",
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
    lastUpdated: "2026-12-18",
    workflowSteps: ["Open PDF", "Annotate & sign", "Export PDF"],
    privacyLabel: "PDFs stay on your device",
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
    shortTitle: "PDF & Word",
    description:
      "Convert PDF to Word (.docx), Text, Markdown, or JPG/PNG images, Word (.docx) to PDF/HTML, and batch convert JPG ↔ PNG ↔ WebP.",
    category: "photo-pdf",
    badge: "All-in-One",
    lastUpdated: "2026-12-18",
    workflowSteps: ["Pick files", "Choose format", "Convert & save"],
    privacyLabel: "Files stay on your device",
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
    lastUpdated: "2026-12-18",
    workflowSteps: ["Add PDF", "Choose DPI", "Save smaller"],
    privacyLabel: "PDFs stay on your device",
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
    lastUpdated: "2026-12-18",
    workflowSteps: ["Add front/back", "Align & mark", "Print A4 PDF"],
    privacyLabel: "ID scans stay on your device",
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
    lastUpdated: "2026-12-18",
    workflowSteps: ["Draw or upload", "Clean edges", "Save PNG/JPG"],
    privacyLabel: "Signatures stay on your device",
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
    lastUpdated: "2026-12-18",
    workflowSteps: ["Choose mode", "Customize", "Download file"],
    privacyLabel: "Processed on your device",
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
    badge: ACTIVE_TAX_YEAR_LABEL,
    lastUpdated: "2026-12-19",
    workflowSteps: ["Enter salary", "Review slabs", "Share summary"],
    privacyLabel: "Calculated locally on your device",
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
    lastUpdated: "2026-12-18",
    workflowSteps: ["Enter units", "Check slabs", "Share estimate"],
    privacyLabel: "Calculated locally on your device",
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
    lastUpdated: "2026-12-18",
    workflowSteps: ["Pick calculator", "Enter figures", "Share summary"],
    privacyLabel: "Calculated locally on your device",
    keywords: ["zakat", "nisab", "pta", "mobile", "imei", "loan", "emi", "car"],
  },
] as const;
