# Docly — Documents, sorted.

**Docly** is a 100% browser-local, mobile-friendly utility platform combining **PDF, Word & Form Photo Tools** with **Pakistan Finance Calculators** on static Next.js hosting (`output: "export"`). Your files never leave your phone.

## Included Tools

### Photo, PDF, Converter & Form Utilities
- **Passport, CNIC & Visa Photo Maker (`/tools/passport-photo`)**: Presets for Pakistan Passport/CNIC (`413×531 px`), FPSC/PPSC/NTS (`300×300 px`), US Visa (`600×600 px`), and UK/Schengen Visa, plus **300 DPI Printable A4 Sheets** (6 or 8 photos with cut guides).
- **Exact-KB Image Compressor (`/tools/image-compressor`)**: Binary-search JPEG/WebP compression + dimension step-down to fit `15 KB`, `20 KB`, `50 KB`, `100 KB`, or custom KB form limits.
- **Client-Side PDF Merge & Split (`/tools/pdf-tools`)**: Images-to-PDF (A4 or fit), Merge PDFs, and Split/Extract Page Ranges powered locally by dynamically imported `pdf-lib`.
- **PDF Editor & Annotator (`/tools/pdf-editor`)**: Add text stamps, place PNG/JPEG signatures, tick checkboxes, redact numbers, rotate, and delete PDF pages locally.
- **PDF ↔ Word, JPG & Document Converter (`/tools/document-converter`)**: Convert PDF to `.docx` (text or page images), `.txt`, `.md`, `.jpg`/`.png`; convert Word `.docx` to `.pdf`/`.html`/`.txt`; and batch convert `JPG ↔ PNG ↔ WebP`.
- **PDF Size Compressor (`/tools/pdf-compressor`)**: Shrink heavy scanned PDFs at `96 / 130 / 170 DPI` for portal file size caps.
- **CNIC Front/Back A4 Print (`/tools/cnic-print`)**: Align CNIC front and back at exact `85.6 × 54 mm` proportions on A4 JPG or PDF.
- **Signature Cleaner (`/tools/signature-maker`)**: Draw or clean scanned signatures into white or transparent PNGs under `20 KB`.
- **Document Watermark & QR Poster (`/tools/watermark-qr`)**: Watermark images/PDFs and build printable WhatsApp/Wi-Fi/URL QR posters.

### Pakistan Finance Calculators
- **Salary & Freelancer Tax Calculator (`/tools/tax-calculator`)**: Reference FY 2025–26 salaried tax slabs + 0.25% PSEB vs. 1% IT export remittance tax comparison.
- **Electricity Bill Estimator (`/tools/electricity-bill`)**: Protected vs. Unprotected residential unit slab breakdown with configurable FCA, fixed charges, TV fee, duty, and GST.
- **Zakat, PTA Mobile Tax & Loan EMI (`/tools/finance-calculators`)**: 2.5% Zakat with Gold/Silver Nisab check, indicative PTA mobile duty tier estimator, and reducing-balance loan EMI calculator.

### AdSense & SEO Pages
- `/` (Tool Directory), `/about`, `/privacy`, `/disclaimer`, `/sitemap.xml`, `/robots.txt`.
- Optional AdSense integration via `NEXT_PUBLIC_ADSENSE_CLIENT` (strictly regex-validated) in [AdSlot.tsx](src/components/ads/AdSlot.tsx).
- Client-side upload validation (magic-byte sniffing, SVG blocking, size/batch limits, and filename sanitization) in [file-security.ts](src/lib/media/file-security.ts) plus static HTTP security headers in [public/_headers](public/_headers).

## Commands

```bash
npm install
npm run dev        # Start local development server
npm run typecheck  # Strict TypeScript check
npm run lint       # ESLint check
npm test           # Vitest unit & component tests
npm run build      # Static export to out/
```

## Switching to a Custom Domain (`CNAME` & Env Vars)

All canonical URLs, `sitemap.xml`, `robots.txt`, Open Graph URLs, and asset prefixes are driven from two environment variables (centralized in [src/lib/brand.ts](src/lib/brand.ts)):

| Variable | GitHub Pages (`/docly`) | Custom Root Domain |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_SITE_URL` | `https://<user>.github.io/docly` | `https://yourdomain.pk` |
| `NEXT_PUBLIC_BASE_PATH` | `/docly` | *(empty / unset)* |

**GitHub Pages custom domain (`CNAME`):**
1. Add your custom domain in **Repository Settings → Pages → Custom domain** (this creates a `CNAME` record/file), or commit a `public/CNAME` file containing just your domain (e.g., `yourdomain.pk`).
2. Point your DNS records to GitHub Pages (or Cloudflare proxy) and enable **Enforce HTTPS**.
3. [deploy.yml](.github/workflows/deploy.yml) automatically sets `NEXT_PUBLIC_BASE_PATH=""` when Pages reports a custom domain, so all links, icons, and the PDF worker serve cleanly from root `/`.
