# FixMyDocs – Project Plan

> **FixMyDocs** is a privacy-first, AdSense-ready multi-tool portal combining **PDF, Word & Form Photo Tools** with **Pakistan & Global Finance Calculators**—running 100% locally in the browser with zero server uploads and zero hosting cost.

## 1. Product Vision & Monetization Principles

- **Pure Passive Traffic & AdSense Ready**: Every tool lives on its own SEO-optimized route (`/tools/<slug>`) with unique metadata, structured informational guides, and FAQs—plus required **About**, **Privacy Policy**, and **Disclaimer** pages for Google AdSense approval.
- **100% Client-Side Privacy**: Photos and PDFs never leave the user's device. Financial inputs are calculated locally in memory.
- **Zero-Cost Static Deployment**: Configured with `output: "export"` so the entire portal deploys free on Cloudflare Pages, GitHub Pages, or Vercel Hobby.
- **Transparent Calculations**: Tax slabs and electricity tariff rates display the exact assumptions and editable custom-rate overrides, with clear disclaimers to verify official government/DISCO portals.

---

## 2. Included Tools & Pages

### A. Document, Photo, PDF & Converter Tools
1. **Passport, CNIC & Visa Photo Maker (`/tools/passport-photo`)**
   - Presets: Pakistan Passport/CNIC (`413×531 px`, `35×45 mm`), FPSC/PPSC/NTS Form (`300×300 px`), US Visa (`600×600 px`, `2×2 in`), UK/Schengen Visa (`413×531 px`).
   - Interactive focal pan, background fill, brightness/contrast adjustment, single photo download, and **Printable A4 Sheet (`2480×3508 px`, 6 or 8 photos with cut guides)**.
2. **Exact-KB Image Compressor & Resizer (`/tools/image-compressor`)**
   - Target exact KB limits (`15 KB`, `20 KB`, `30 KB`, `50 KB`, `100 KB`, `200 KB`, or custom KB) for online admission/job forms, automatically stepping down JPEG/WebP quality and dimensions if needed until `blob.size <= targetBytes`.
3. **Client-Side PDF Merge & Split Toolkit (`/tools/pdf-tools`)**
   - Powered locally by dynamically imported `pdf-lib`: **Images to PDF**, **Merge Multiple PDFs**, and **Split / Extract PDF Pages** (`1-3, 5`).
4. **PDF Editor, Sign & Annotate (`/tools/pdf-editor`)**
   - Open local PDFs via `pdfjs-dist`, add text boxes, place PNG/JPEG signature stamps, tick/cross marks, whiteout/black redact boxes, rotate or delete pages, and export via `pdf-lib`.
5. **All-in-One Document & Format Converter (`/tools/document-converter`)**
   - **PDF → Word (.docx)** (selectable text or visual scanned-page images), **PDF → JPG/PNG/TXT/MD**, **Word (.docx) → PDF/HTML/TXT**, **Text → PDF/Word**, and **JPG ↔ PNG ↔ WebP**.
6. **PDF Size Compressor (`/tools/pdf-compressor`)**
   - Shrink image-heavy scanned PDFs at `96 / 130 / 170 DPI` for strict `1 MB / 2 MB` portal limits.
7. **CNIC Front & Back A4 Print Maker (`/tools/cnic-print`)**
   - Exact `85.6 × 54 mm` card sizing on `300 DPI` A4 sheets/PDFs with optional privacy watermark.
8. **Signature & Stamp Cleaner (`/tools/signature-maker`)**
   - Draw or clean scanned signatures onto crisp white/transparent PNG under `20 KB`.
9. **Document Watermark & QR Poster Maker (`/tools/watermark-qr`)**
   - Stamp diagonal watermarks on images/PDFs and generate printable QR PNG/SVG/poster cards for WhatsApp, Wi-Fi, or links.

### B. Pakistan & Global Finance Calculators
4. **Pakistan FBR Salary & Freelancer Tax Calculator (`/tools/tax-calculator`)**
   - Monthly & annual salaried tax breakdown (with clearly labeled `FY 2025-26` reference slabs + editable custom effective rate option) and **IT/Freelancer Export Tax** comparison (`0.25%` PSEB vs. `1%` standard export remittance).
5. **Pakistan Electricity Bill Estimator (`/tools/electricity-bill`)**
   - Residential protected vs. unprotected unit slab estimator (1–100, 101–200, 201–300, 301–700, 700+), configurable base rate / FCA / fixed charges / taxes for LESCO, KE, IESCO, MEPCO, FESCO bills.
6. **Zakat, PTA Mobile Tax & Loan/EMI Calculators (`/tools/finance-calculators`)**
   - **Zakat Calculator** (cash, gold, silver, investments minus liabilities, Nisab check, `2.5%` due).
   - **PTA Mobile Tax Estimator** (Passport vs. CNIC rough tier estimator + official `*8484#` / DIRBS guidance).
   - **Loan / Car / Home EMI Calculator** (monthly installment, total markup, total payable).

### C. AdSense Trust & Compliance Pages
- `/` — Clean Multi-Tool Hub with category filtering and search.
- `/about` — Platform mission, privacy guarantees, and contact/support guidance.
- `/privacy` — Zero-upload processing guarantee + AdSense cookie disclosure placeholder.
- `/disclaimer` — Transparent financial/tax/tariff calculation disclaimer.
- `sitemap.xml` & `robots.txt` — Static-export SEO routes.
