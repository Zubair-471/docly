# FixMyDocs — Phase 0 Audit Report

**Audit Date:** 2026-12-18  
**Commit Audited:** `3ac6037` (`main`)  
**Policy:** Read-only audit prior to Phase 1+ implementation (`AUDIT.md` only).

---

## 1. Repository Stack, Build System & Folder Structure

| Area | Current State |
| --- | --- |
| **Framework** | Next.js `16.5.2` (App Router, Turbopack), React `19.3.1`, TypeScript `6.0.3` |
| **Styling** | Tailwind CSS `4.3.5` (`@tailwindcss/postcss`), CSS custom properties (`src/app/globals.css`), Google Fonts via `next/font/google` (`Space Grotesk`, `Inter`, `JetBrains Mono`) |
| **Build & Export** | Static export (`output: "export"` in `next.config.ts`), `images: { unoptimized: true }`, optional `NEXT_PUBLIC_BASE_PATH` (`""` locally, `/fixmydocs` in GitHub Pages CI) |
| **CI/CD** | `.github/workflows/deploy.yml` builds and deploys `./out` to GitHub Pages on pushes to `main`. **Gap:** CI runs `npm ci` and `npm run build` only — `npm run lint`, `npm run typecheck`, and `npm test` are not enforced in CI, and there are no PR preview deploys. |
| **Testing** | Vitest `5.1.2` + Testing Library (`16` test files, `53` passing tests), plus local Chrome CDP & HTTP load scripts |

### Folder Structure
```text
.
├── .github/workflows/deploy.yml   # GitHub Pages deploy (missing lint/typecheck/test CI)
├── public/
│   ├── _headers                   # Security headers (ignored on GitHub Pages; missing CSP)
│   └── pdf.worker.min.mjs         # PDF.js worker (1,242.1 KB)
├── src/
│   ├── app/                       # App Router pages (/, /about, /privacy, /disclaimer, 12 /tools/*, robots.ts, sitemap.ts)
│   ├── components/
│   │   ├── ads/AdSlot.tsx         # Conditional AdSense slot (inactive without client ID)
│   │   ├── hub/ToolDirectory.tsx  # Homepage searchable/filterable 12-tool directory
│   │   ├── layout/                # Header.tsx, Footer.tsx, ToolPageShell.tsx
│   │   ├── theme/                 # ThemeProvider.tsx, ThemeToggle.tsx
│   │   └── tools/                 # 12 client tool UI components + CopySummaryButton.tsx
│   ├── lib/
│   │   ├── calculators/           # pk-tax.ts (FY 2025-26 hardcoded), electricity-bill.ts, finance.ts
│   │   ├── media/                 # canvas-utils, file-security, image-kb, passport-canvas, cnic-print,
│   │   │                          # signature-canvas, doc-converter, rich-html-pdf, pdf-operations,
│   │   │                          # pdf-compress, pdf-editor, pdfjs-client, qr-card, watermark-media
│   │   ├── download.ts, object-url.ts, theme.ts, tools-registry.ts
│   ├── types/mammoth.d.ts
│   └── __tests__/                 # Integration, TDD, and 1,000-user stress tests
└── next.config.ts, package.json, tsconfig.json, eslint.config.mjs, vitest.config.mts
```

---

## 2. Dependencies, Outdated Packages & Vulnerabilities

`npm audit` reports **0 vulnerabilities** (`83` prod, `469` dev, `129` optional, `612` total).

### Production Dependencies (`package.json`)
- `next`: `^16.5.2` (latest `16.5.3`)
- `react` / `react-dom`: `^19.3.1` (up to date)
- `lucide-react`: `^1.93.0` (latest `1.94.0`)
- `docx`: `^9.17.0` (up to date)
- `mammoth`: `^1.13.1` (up to date)
- `pdf-lib`: `^1.17.1` (up to date)
- `pdfjs-dist`: `^6.5.438` (up to date)
- `qrcode`: `^1.5.4` (up to date)

### Outdated Dev Packages (`npm outdated`)
- `eslint`: `9.39.5` -> `10.17.0` (major)
- `eslint-config-next`: `16.5.2` -> `16.5.3` (patch)
- `typescript`: `6.0.3` -> `7.0.2` (major)

---

## 3. Production Build (`out/`) Bundle Sizes & Assets

- **Total static export (`out/`):** `5.34 MB` across `143` files
- **Client JS chunks:** `33` files totaling `2,373.7 KB`
- **Largest assets in `out/`:**
  1. `pdf.worker.min.mjs` — `1,242.1 KB`
  2. `_next/static/chunks/15tt7c4qhwyp7.js` — `436.7 KB`
  3. `_next/static/chunks/3f9n_5lwhhb4v.js` — `376.6 KB`
  4. `_next/static/chunks/31y_86ojzarym.js` — `326.1 KB`
  5. `_next/static/chunks/1b7swzvrfqic5.js` — `236.3 KB`
  6. `_next/static/chunks/3_-b3n63suf40.js` — `224.2 KB`
  7. `_next/static/chunks/3bpkz8dol9pi8.js` — `167.4 KB`
  8. `_next/static/chunks/0cz1d0mv5g_q7.js` — `110.0 KB`
  9. `index.html` — `91.4 KB` (`tools/*.html`: `49.2 KB` – `55.3 KB`)
  10. `_next/static/media/ec33ee2db8337cf3-s.3fktc8x8zr9e8.woff2` — `82.8 KB`
- **Asset gaps in `public/`:** No `favicon.ico` (triggers HTTP 404 on every load), no app icons / `manifest.webmanifest`, no Open Graph images (`og-*.png`).

---

## 4. Dead Code & Dormant Code Inventory

- **Unused UI components / pages:** None orphaned (`ToolPageShell`, `Header`, `Footer`, `ToolDirectory`, and all 12 tools are wired).
- **Dormant monetization code:** `src/components/ads/AdSlot.tsx` is mounted on `/` and `ToolPageShell.tsx`, returning `null` until `NEXT_PUBLIC_ADSENSE_CLIENT` matches `ca-pub-\d{10,20}`.
- **Exported helper/type symbols unused outside source module/tests:** `ToolFaqItem` (`ToolPageShell.tsx`), calculator interfaces (`pk-tax.ts`, `electricity-bill.ts`, `finance.ts`), media interfaces (`canvas-utils.ts`, `cnic-print.ts`, `passport-canvas.ts`, `pdf-compress.ts`, `pdf-editor.ts`, `pdf-operations.ts`, `pdfjs-client.ts`, `qr-card.ts`, `rich-html-pdf.ts`, `signature-canvas.ts`, `watermark-media.ts`), and test-targeted exports (`validateDocxUpload`, `MAX_PDF_FILE_BYTES`, `buildCompressedFilename`, `getPassportPreset`, `computeZoomedCoverCrop`, `parsePageRanges`, `MAX_REORDER_PAGES`, `buildQrPayload`, `parseRichHtmlBlocks`, `isThemeMode`, `resolveTheme`). These are clean library/test exports rather than broken code, though keeping internal interfaces non-exported where unneeded will tighten module boundaries.
- **Web Workers:** **0 custom Web Workers** (`new Worker` appears nowhere in `src/`). Only `pdfjs-dist` uses `/pdf.worker.min.mjs`. Heavy rasterization, `pdf-lib` assembly, Word HTML rendering, and canvas compression run on the main thread.

---

## 5. Mobile Lighthouse Audit (Measured on Local Static `out/` via Chrome Headless)

| Route | Performance | Accessibility | Best Practices | SEO | FCP | LCP | CLS | TBT | Speed Index |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `/` | `96` | `96` | `96` | `100` | `1.4 s` | `1.4 s` | `0.003` | `220 ms` | `1.4 s` |
| `/tools/document-converter` | `93` | `96` | `96` | `100` | `1.2 s` | `1.2 s` | `0` | `310 ms` | `1.6 s` |
| `/tools/passport-photo` | `96` | `90` | `96` | `100` | `1.2 s` | `1.2 s` | `0` | `230 ms` | `2.0 s` |
| `/tools/tax-calculator` | `97` | `93` | `96` | `100` | `1.3 s` | `1.3 s` | `0` | `180 ms` | `1.3 s` |

### Failing / Sub-100 Lighthouse Audits
1. **`errors-in-console` (Best Practices `96` across all 4 routes):** Browser logs a `404` for `/favicon.ico` on every page load (`public/favicon.ico` is missing).
2. **`label` (Accessibility `90` on `/tools/passport-photo`):** `PassportPhotoTool.tsx` uses a hidden `<input type="file" accept="image/jpeg,image/png,image/webp" class="sr-only">` triggered by a `<button>` instead of being wrapped by a `<label>` or given `aria-label`.
3. **`aria-prohibited-attr` (Accessibility `93` on `/tools/tax-calculator`):** `TaxCalculatorTool.tsx:163` puts `aria-label="Take-home versus tax proportion bar"` on a bare `<div>` without a valid ARIA `role`.
4. **`color-contrast` (all 4 routes):** Subtle foreground/accent color combinations flagged by axe contrast checks.
5. **Performance opportunities (`document-converter` TBT `310 ms`, `cache-insight`, `render-blocking-insight`):** Local test server served without cache headers; CSS/JS hydration causes `220–310 ms` TBT on mobile throttling (`Time to Interactive 5.4 s – 6.1 s`).

---

## 6. Page & Route SEO Audit (`out/*.html`)

Every built HTML route was inspected against SEO targets (`title <= 60 chars`, `meta description <= 155 chars`, `1 H1`, `<link rel="canonical">`, `og:image`, JSON-LD, `400–700` original words, `5–8` FAQs):

| Route | Title Len | Desc Len | H1 Count | FAQs | Main Words* | Canonical | OG Image | JSON-LD |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `/` | `60` | **`204`** | `1` | `0` | `626` | **Missing** | **Missing** | `0` |
| `/about` | `27` | `130` | `1` | `0` | `139` | **Missing** | **Missing** | `0` |
| `/privacy` | `26` | `125` | `1` | `0` | `142` | **Missing** | **Missing** | `0` |
| `/disclaimer` | `50` | `139` | `1` | `0` | `150` | **Missing** | **Missing** | `0` |
| `/404` & `/_not-found` | `34` | **`204`** | `1` | `0` | `7` | **Missing** | **Missing** | `0` |
| `/tools/cnic-print` | **`69`** | `143` | `1` | **`1`** | `337` | **Missing** | **Missing** | `0` |
| `/tools/document-converter` | **`70`** | **`165`** | `1` | **`2`** | `324` | **Missing** | **Missing** | `0` |
| `/tools/electricity-bill` | **`73`** | `149` | `1` | **`2`** | `359` | **Missing** | **Missing** | `0` |
| `/tools/finance-calculators` | **`71`** | `131` | `1` | **`2`** | `312` | **Missing** | **Missing** | `0` |
| `/tools/image-compressor` | **`63`** | `142` | `1` | **`2`** | `312` | **Missing** | **Missing** | `0` |
| `/tools/passport-photo` | **`66`** | `140` | `1` | **`2`** | `389` | **Missing** | **Missing** | `0` |
| `/tools/pdf-compressor` | **`71`** | **`156`** | `1` | **`1`** | `295` | **Missing** | **Missing** | `0` |
| `/tools/pdf-editor` | **`77`** | **`170`** | `1` | **`2`** | `331` | **Missing** | **Missing** | `0` |
| `/tools/pdf-tools` | `60` | `110` | `1` | **`2`** | `267` | **Missing** | **Missing** | `0` |
| `/tools/signature-maker` | **`78`** | `152` | `1` | **`1`** | `320` | **Missing** | **Missing** | `0` |
| `/tools/tax-calculator` | **`76`** | `140` | `1` | **`2`** | `428` | **Missing** | **Missing** | `0` |
| `/tools/watermark-qr` | **`73`** | `155` | `1` | **`1`** | `274` | **Missing** | **Missing** | `0` |

*\*`Main Words` counts all visible text inside `<main>`, including tool UI controls — actual editorial body copy on each tool page is roughly `120–220` words.*

### Summary of SEO / Content Findings
- **`SITE_CONFIG.url`** defaults to `"https://fixmydocs.example"` (`src/lib/tools-registry.ts:20`), affecting `sitemap.xml` and `robots.txt` when `NEXT_PUBLIC_SITE_URL` is unset.
- **0 canonical tags, 0 OG/Twitter images, 0 JSON-LD schemas** across all `18` HTML files.
- **11 of 12 tool titles** exceed `60` characters (`63–78` chars) due to `| FixMyDocs` template suffix combined with long page titles.
- **4 routes** exceed `155`-character meta descriptions (`/` `204`, `pdf-editor` `170`, `document-converter` `165`, `pdf-compressor` `156`).
- **Thin tool copy & FAQs:** Each tool only has `1–2` FAQs (plan target: `5–8`) and lacks dedicated `"How to use"`, `"Why use this tool"`, `"Requirements and sizes"` H2 structure and `"Last updated"` / Roman Urdu / Urdu layers.
- **Missing sections/pages:** No custom `not-found.tsx`, no `/guides` section, no `/contact` page, no `/terms` page, no `CHANGELOG.md`.

---

## 7. Real-File, 20.61 MB PDF & Corrupted-File Tool Testing

Tested every category against valid files (PDF, DOCX, PNG, JPG), a freshly generated **`20.61 MB` 10-page PDF**, and malformed/corrupted files in headless Chrome (`out/`):

| Test Scenario | Observed Result |
| --- | --- |
| Valid all-12-tool happy-path E2E (`audit-all-12-tools.mjs`) | Pass on all 12 tools + responsive `375px` & `1440px` checks, `0` console/page errors |
| **`20.61 MB` PDF -> PDF Compressor (`/tools/pdf-compressor`)** | Compressed `20.61 MB` → `3.1 MB` (`85%`, `10 pages`) in `3.18 s`; Download button shown. Runs on UI main thread. |
| **`20.61 MB` PDF -> PDF Split/Extract (`/tools/pdf-tools`)** | Extracted selected pages in `319 ms`, Download PDF button ready cleanly. |
| **`20.61 MB` PDF -> PDF Editor (`/tools/pdf-editor`)** | Loaded and rendered canvas cleanly with `0` errors. |
| **`20.61 MB` PDF -> Document Converter (`/tools/document-converter`)** | Accepted `20.61 MB` PDF cleanly (`Word document` status, `0` alerts/errors). |
| **Corrupt `.pdf` -> PDF Compressor** | Rejected cleanly with `"Invalid PDF structure."` |
| **Corrupt `.pdf` -> PDF Editor** | Rejected cleanly with `"Could not open \"corrupt.pdf\". Make sure it is not password-encrypted."` |
| **Corrupt `.pdf` -> Watermark PDF** | **Raw parser leak:** `"Failed to parse PDF document (line:2 col:50 offset=9): Failed to parse invalid PDF object"` |
| **Corrupt `.docx` -> Document Converter (Word -> PDF)** | **No validation on file selection;** clicking Export leaks raw JSZip error: `"Corrupted zip: can't find end of central directory"` |
| **Corrupt `.jpg` -> Passport / Image Compress / CNIC / Signature** | All 4 rejected cleanly with `"Could not decode the selected image."` |
| **SVG spoofed as `.jpg` -> Passport Photo** | Blocked by magic-byte check: `"spoof-svg.jpg is not a valid JPEG, PNG, or WebP image (file signature mismatch)."` |

---

## 8. Prioritized Bug & Gap List (Actionable for Phases 1–12)

### High Priority (User Trust, Security Headers, A11y & Correctness)
1. **Missing Custom Domain / Base Path / `_headers` Enforcement:** App currently deploys via GitHub Pages (`/fixmydocs`), which ignores `public/_headers`. Moreover, `public/_headers` lacks a `Content-Security-Policy` directive while the homepage claims `"strict CSP-ready headers"`. (`src/app/page.tsx:270`, `public/_headers`, `.github/workflows/deploy.yml`).
2. **Hardcoded FY 2025–26 & Rate Tables without `data/*.json`:** Tax calculator references `FY 2025–26` (`src/lib/calculators/pk-tax.ts`, `src/app/tools/tax-calculator/page.tsx`, `src/components/tools/TaxCalculatorTool.tsx`), electricity and PTA tiers are hardcoded in `.ts` files, and calculators lack `"Last verified"` dates and official tariff citations.
3. **Missing `favicon.ico` (404 on every load) & Custom `not-found.tsx`:** Causes Lighthouse Best Practices penalty (`96`) and default Next.js 404 HTML (`204`-char description, no helpful tool links).
4. **WCAG Accessibility Bugs Caught by Lighthouse:**
   - Unlabeled `<input type="file" class="sr-only">` in `PassportPhotoTool.tsx:230` (`Accessibility 90`).
   - Prohibited `aria-label` on roleless `<div>` in `TaxCalculatorTool.tsx:163` (`Accessibility 93`).
   - Color-contrast failures on secondary/soft elements (`color-contrast` audit).
5. **Raw Internal Error Messages on Corrupted Uploads:**
   - `DocumentConverterTool.tsx:431` skips validation on `.docx` selection and exposes JSZip `"Corrupted zip: can't find end of central directory"`.
   - `WatermarkQrTool.tsx` / `watermarkPdfFile` exposes raw `pdf-lib` line/offset parse errors on corrupted PDFs.

### Medium Priority (UX, Mobile Ergonomics, Performance & SEO)
6. **Touch Targets Under 44px:** `min-h-8` (`32 px`) and `min-h-9` (`36 px`) controls appear across `ThemeToggle`, `CopySummaryButton`, `ToolDirectory`, and tool components instead of `min-h-11` (`44 px`) mobile touch targets.
7. **Main-Thread Heavy Processing & Progress Feedback:** `compressPdfFile`, `exportEditedPdf`, `convertPdfToImages`, `convertPdfToWordDocx`, and `renderFormattedHtmlToPdf` execute on the UI thread with no Web Workers; only `PdfCompressorTool` shows progress feedback (`page X of Y`).
8. **Download Button Visibility on Mobile:** Tool download cards render at the bottom of controls below previews rather than using a sticky/always-accessible mobile download action bar.
9. **Homepage Copy Clutter & Duplicated Tool Links:** Same tools are linked across Hero CTA buttons, `STUDIO_TAGS` ("Quick Access"), `HERO_DECK` ("Studio Launchpad"), `ToolDirectory` (with "Flagship" split), and `Footer`; uses internal/tech jargon (`"LOCAL RAM READY"`, `"Studio Launchpad"`, `"Flagship"`, `"Magic-Byte Upload Shield"`, `"0 KB Uploaded to Remote Servers"`). Header currently has `7` nav items + CTA (`8` links) instead of simplified `4–5` links.
10. **SEO Gaps Across All 18 Routes:** Missing `canonical`, `og:image`, Twitter image, JSON-LD (`SoftwareApplication`, `FAQPage`, `BreadcrumbList`), thin `1–2` FAQs and short tool copy, overlong titles (`>60` chars) and meta descriptions (`>155` chars), no Roman Urdu/Urdu layer, no `/guides`.

### Low Priority (Trust Pages, PWA, Analytics & Growth)
11. **Missing Legal/Trust & Growth Foundations:** No `/contact` page or contact email, no `/terms` page, Privacy Policy needs AdSense/cookie consent clarity once live, no PWA `manifest.webmanifest`/service worker, no privacy-safe event analytics, no WhatsApp share action on tool results, and no `CHANGELOG.md`.
