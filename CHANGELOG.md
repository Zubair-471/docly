# Changelog

All notable changes to **Docly** are documented in this file.

## [UI/UX Redesign] — Warm Editorial Utility & Categorized Navigation (2026-12-21)

- Audited current frontend in `FRONTEND_AUDIT.md` (`S1`) and generated `design-system/docly/MASTER.md` (`S2`) via `ui-ux-pro-max`.
- Switched display typography to self-hosted `Newsreader` serif paired with `Inter`, `JetBrains Mono`, and `Noto Nastaliq Urdu` (`S2`).
- Replaced flat header nav with 3 category dropdown menus (`PDF & Docs`, `Photo, ID & Career`, `Pakistan Finance`) plus mobile accordions.
- Redesigned homepage (`S4`): asymmetric hero + 1-tap `TaskChooser`, real CNIC/Passport before/after samples moved higher, scannable task-grouped `ToolDirectory` (`Photos & ID`, `PDF`, `Convert`, `Money & Pakistan`, `Study & Career`), and a 3-column `Footer` (`S3`).
- Simplified `ToolPageShell` (`S5–S6`) for faster mobile above-the-fold tool access, uniform `strokeWidth={1.75}` icons, `:focus-visible` rings, and logical RTL-safe properties.
- Verified with `eslint .`, `tsc --noEmit`, `vitest run` (28 files, 103 tests), `next build` (56 static pages), and desktop/mobile headless Chrome screenshots in `docs/redesign/` (`S7`).

## [Phase 5] — Trust Pages, JSON Rate Tables, Progress UX & Offline PWA (2026-12-19)

- Added `/contact` and `/terms` pages, updated `/privacy` (preset `localStorage`, AdSense consent clarity, offline caching disclosure), and wired both into `Footer` and `sitemap.xml`.
- Extracted hardcoded Pakistan tax slabs, electricity tariffs, and PTA/Nisab thresholds into `src/data/*.json` with `lastVerified` dates and official source citations displayed in the calculator UIs.
- Added page-by-page `role="progressbar"` feedback in `DocumentConverterTool` and cooperative UI-thread yielding in `doc-converter.ts` and `pdf-compress.ts`.
- Added subpath-safe offline service worker (`public/sw.js`) and production registration via `ServiceWorkerRegister`.

## [Phase 4] — Guides Hub & Deployment Fixes (2026-12-18)

- Added `/guides` hub (`GuideDirectory`) and 15 static-exported `/guides/<slug>` editorial guides (800+ words each) linked bidirectionally with all 12 tools via `ToolPageShell`, homepage featured guides, header/footer navigation, `sitemap.xml`, `Article`/`FAQPage`/`BreadcrumbList` JSON-LD, and bilingual Urdu tips.
- Added `wrangler.jsonc` configured for Cloudflare Workers Static Assets (`./out`, `auto-trailing-slash`, `404-page`) so `npx wrangler deploy` deploys static exports directly without failing on `@opennextjs/cloudflare`.
- Fixed GitHub Pages `deploy.yml` subpath resolution (`/${REPO_NAME}` when not on custom domain) and moved PR-only Cloudflare preview deploys into `.github/workflows/preview.yml`.

## [Phase R] — Brand Rebrand, Design System & UX Polish (2026-12-18)

### Phase R6 — QA & Documentation
- Re-verified `eslint .`, `tsc --noEmit`, `vitest run` (`16` files, `53/53` passing), `next build` (`21/21` static routes), headless Chrome E2E across all 12 tools + `360px` responsive checks (`0` console/page errors), and Mobile Lighthouse (`100` Accessibility, `100` Best Practices, `100` SEO, `CLS 0`).
- Added explicit dimensions + compressed WebP previews for homepage sample outputs (`17 KB` total) and switched dark/light text highlights to `--accent-link` for full WCAG AA contrast.
- Added [DESIGN.md](DESIGN.md) and initialized [CHANGELOG.md](CHANGELOG.md).

### Phase R5 — Tool Page UX
- Standardized all tool headers to a visible 3-step `01 Upload · 02 Adjust · 03 Download` workflow indicator.
- Added sticky bottom mobile download bars (`MobileStickyDownloadBar`), subtle checkmark feedback, WhatsApp Share buttons (`WhatsAppShareButton`), and persistent last-used tool presets (`localStorage` wrapped in `try/catch` via `useRestoredToolPrefs` / `readToolPrefs` / `saveToolPrefs`).
- Fixed unlabeled `<input type="file">` accessibility in `PassportPhotoTool` and `role="img"` on calculator proportion bars (`TaxCalculatorTool`, `ElectricityBillTool`, `FinanceCalculatorsTool`).
- Replaced raw `pdf-lib`/JSZip parse exceptions in `WatermarkQrTool`, `DocumentConverterTool`, `PdfToolkit`, `PdfCompressorTool`, and `PdfEditorTool` with friendly actionable error messages.

### Phase R4 — Homepage Redesign
- Redesigned `/` with *"What do you need to do today?"* interactive 4-task selector (`TaskChooser`), horizontal-scroll Popular strip, varied layout cadence (hero, scroll row, directory grid, before/after sample showcase, numbered steps, privacy + maker block), Urdu touches (`آپ کی فائلز آپ کے پاس ہی رہتی ہیں`), and real sample sheets generated from Docly's CNIC & Passport Photo engines.

### Phase R3 — Design System
- Switched to the Docly palette (`#0B6B4F` primary, `#F5B83D` warm yellow, `#FAF7F2` canvas, `#1B1F1D` text) with light default + optional `.dark` mode, self-hosted `Plus Jakarta Sans`, `Inter` (`16px` min body), `JetBrains Mono`, and `Noto Nastaliq Urdu`, plus reusable accessible primitives in `src/components/ui/primitives.tsx`.

### Phase R2 — Logo & Brand Assets
- Designed original rounded geometric `"Docly"` SVG logo + corner-folded document checkmark mark (`icon-light.svg`, `icon-dark.svg`, `logo-light.svg`, `logo-dark.svg`), `favicon.ico`, `180×180` `apple-touch-icon.png`, `192/512` PWA icons, and `1200×630` `og-default.png` under `/public/brand/`.

### Phase R1 — Brand Config & Full Rename
- Added central [`src/lib/brand.ts`](src/lib/brand.ts) config (`Docly` · `"Documents, sorted."`), replaced all `FixMyDocs`/`FD` references across pages, metadata, downloads, docs, CI, and tests, and configured `SITE_CONFIG.url` strictly via `NEXT_PUBLIC_SITE_URL` with an explicit placeholder fallback.

## [Phases 0–2] — Audit, Foundation & Cleanup (2026-12-18)
- **Phase 2:** Simplified top navigation to 5 items, removed duplicate home tool grids/jargon, added 3-step *How it works* and visible *Is it really private?* sections.
- **Phase 1:** Configured `/` root basePath, added `public/_headers` (CSP + HSTS), `public/_redirects`, custom `not-found.tsx`, `favicon.ico`, and GitHub Actions CI (`lint`, `typecheck`, `test`, `build`).
- **Phase 0:** Completed read-only audit (`AUDIT.md`) covering dependencies, `out/` bundles, Mobile Lighthouse baselines, route SEO gaps, and `20.61 MB` / corrupted file edge testing.
