# FixMyDocs – System Architecture

## 1. Architectural Overview

FixMyDocs is a **100% static-exportable (`output: "export"`), client-side Next.js App Router portal**. Every route prerenders to static HTML/CSS/JS in `out/`, ensuring instant TTFB, high Core Web Vitals for Google SEO, and \$0 hosting cost.

```text
src/
├── app/
│   ├── layout.tsx                    # Root layout, SEO metadata, Header/Footer, ThemeProvider
│   ├── page.tsx                      # Tool directory hub (search + Photo/PDF & Finance tabs)
│   ├── globals.css                   # Tailwind CSS v4 light/dark tokens & tabular-nums
│   ├── sitemap.ts & robots.ts        # Static SEO sitemap & robots.txt generation
│   ├── about/page.tsx                # AdSense compliance: About page
│   ├── privacy/page.tsx              # AdSense compliance: Privacy Policy
│   ├── disclaimer/page.tsx           # AdSense compliance: Calculation Disclaimer
│   └── tools/
│       ├── passport-photo/page.tsx      # Passport, CNIC, FPSC & Visa Photo Maker + A4 Sheet
│       ├── image-compressor/page.tsx    # Exact-KB Image Compressor & Resizer
│       ├── pdf-tools/page.tsx           # Images-to-PDF, Merge PDF, Extract/Split PDF
│       ├── pdf-editor/page.tsx          # PDF Editor (text, signatures, redact, rotate, delete)
│       ├── document-converter/page.tsx  # PDF ↔ Word/JPG/Text, Word → PDF/HTML, Image Formats
│       ├── pdf-compressor/page.tsx      # Scanned PDF DPI & JPEG Size Compressor
│       ├── cnic-print/page.tsx          # Exact-size CNIC Front/Back A4 Sheet/PDF Maker
│       ├── signature-maker/page.tsx     # Draw/Clean Signature + Transparent PNG & <20KB Export
│       ├── watermark-qr/page.tsx        # Image/PDF Watermarking & WhatsApp/Wi-Fi QR Poster
│       ├── tax-calculator/page.tsx      # Pakistan FBR Salaried & Freelancer Tax Calculator
│       ├── electricity-bill/page.tsx    # Pakistan Electricity Unit Slab Bill Estimator
│       └── finance-calculators/page.tsx # Zakat, PTA Mobile Tax & Loan/EMI Calculators
├── components/
│   ├── layout/                       # Header, Footer, ThemeProvider, ThemeToggle, ToolPageShell
│   ├── ads/                          # AdSlot placeholder container (regex-validated publisher/slot IDs)
│   ├── hub/                          # Home directory search & category filter grid
│   └── tools/                        # Interactive tool panels + CopySummaryButton helper
└── lib/
    ├── tools-registry.ts             # Central SEO metadata & directory registry
    ├── theme.ts                      # Light/Dark/System theme persistence
    ├── object-url.ts                 # Tracked Object URL creation & cleanup
    ├── media/
    │   ├── canvas-utils.ts           # Shared image decode, cover-crop, and blob encoding
    │   ├── file-security.ts          # Magic-byte sniffing, SVG blocking, size/batch limits & filename sanitizer
    │   ├── image-kb.ts               # Exact-KB compression & dimension step-down algorithm
    │   ├── passport-canvas.ts        # Single photo & 300 DPI A4 print sheet renderer
    │   ├── pdf-operations.ts         # Dynamic-import pdf-lib merge/split/images-to-pdf
    │   ├── pdfjs-client.ts           # Local-worker pdfjs-dist loader, renderer & text extractor
    │   ├── pdf-editor.ts             # Vector annotation, signature stamp, redaction & rotation
    │   ├── pdf-compress.ts           # Scanned PDF DPI downsampler + JPEG PDF packager
    │   ├── doc-converter.ts          # PDF ↔ Word (.docx)/JPG/TXT, Word → PDF/HTML, Image formats
    │   ├── cnic-print.ts             # Real-scale CR80 CNIC A4 sheet/PDF layout renderer
    │   ├── signature-canvas.ts       # Luminance background removal, ink recoloring & KB fit
    │   ├── watermark-media.ts        # Image & PDF watermark stamper
    │   └── qr-card.ts                # SVG/PNG QR & printable poster generator
    └── calculators/
        ├── pk-tax.ts                 # Salaried slabs & PSEB/standard export tax calculator
        ├── electricity-bill.ts       # Protected/unprotected slab estimator + FCA/taxes
        └── finance.ts                # Zakat Nisab, PTA tier estimator, Loan/EMI math
public/
└── _headers                          # Static HTTP security headers (nosniff, DENY framing, COOP, Permissions-Policy)
```

## 2. AdSense & SEO Readiness Design

- **CLS-Safe Ad Slot Containers (`AdSlot.tsx`)**: Reserves clean, labeled layout space in tool sidebars/below-tool guide sections without blocking interactive buttons or pushing content on load, ready for Google AdSense script insertion once approved.
- **Rich Informational Content per Tool**: Each `/tools/*` page pairs the interactive browser tool with step-by-step usage notes and FAQs to provide substantive content for users and search engines.
- **Dynamic Imports for Heavy Libraries**: `pdf-lib` is imported dynamically inside `pdf-operations.ts` so calculator pages and the homepage stay tiny.
- **Memory & Object URL Safety**: All generated Canvas and PDF `Blob` URLs are tracked via `ObjectUrlRegistry` and revoked on replacement, reset, or unmount.
- **Upload & Export Security**: `file-security.ts` verifies binary magic bytes (JPEG/PNG/WebP/PDF), blocks `.svg` and spoofed uploads, enforces 40 MiB image / 100 MiB PDF / 25-file batch limits, and sanitizes all downloaded filenames. `public/_headers` configures `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, and `Cross-Origin-Opener-Policy` for static hosts.
