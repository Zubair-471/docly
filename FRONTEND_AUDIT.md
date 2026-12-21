# Docly Front-End UI/UX Audit (`S1`)

**Audit Date:** 2026-12-21  
**Site:** Docly (`https://zubair-471.github.io/docly/`)  
**Scope:** Read-only audit of stack, routes, layout components, CSS tokens, hardcoded styles, and generic/templated patterns prior to redesign.

---

## 1. Framework, Dependencies & Font Stack

| Layer | Current State |
|---|---|
| **Framework** | Next.js `16.5.2` (App Router, `output: "export"`), React `19.3.1`, TypeScript `6.0.3` |
| **Styling** | Tailwind CSS `4.3.5` (`@tailwindcss/postcss`), CSS custom properties in `src/app/globals.css`, dark mode via `.dark` class (`ThemeProvider`) |
| **Icons** | `lucide-react` `^1.93.0` |
| **Fonts (`src/app/layout.tsx`)** | `Plus_Jakarta_Sans` (`--font-display`, weights 600/700/800), `Inter` (`--font-sans`), `JetBrains_Mono` (`--font-mono`), `Noto_Nastaliq_Urdu` (`--font-urdu`, `preload: false`) via `next/font/google` |

---

## 2. Routes & Layout Components

- **Static Routes (29 App Router page files / 56 prerendered pages):**
  - `/` (`src/app/page.tsx`) — Hero + `TaskChooser` + quick-links strip + `ToolDirectory` + before/after samples + numbered how-it-works + featured guides + privacy/maker block
  - `/tools/*` (17 tool pages: `passport-photo`, `image-compressor`, `pdf-tools`, `pdf-editor`, `pdf-compressor`, `document-converter`, `cnic-print`, `signature-maker`, `watermark-qr`, `tax-calculator`, `electricity-bill`, `finance-calculators`, `cgpa-calculator`, `aggregate-calculator`, `invoice-generator`, `cv-builder`, `property-vehicle-tax`)
  - `/guides`, `/guides/[slug]` (15 guides)
  - `/tax`, `/tax/[salary]` (10 curated salary breakdown pages)
  - `/updates`, `/about`, `/contact`, `/privacy`, `/terms`, `/disclaimer`, `/_not-found`
- **Core Layout Components:**
  - `src/components/layout/Header.tsx` — Sticky rounded pill bar with `DoclyLogo`, 3 category dropdowns (`PDF & Docs`, `Photo, ID & Career`, `Pakistan Finance`), `Guides`, `Updates`, `ThemeToggle`, and mobile accordion menu.
  - `src/components/layout/Footer.tsx` — 4-column footer repeating every tool link across 2 columns (`PDF & Converters`, `Forms & Finance`) + `Guides & Legal`.
  - `src/components/layout/ToolPageShell.tsx` — Shared tool wrapper (`studio-panel studio-blueprint` hero banner, breadcrumb, badge + privacy pill, 3-step `01/02/03` strip, tool canvas, `howToUse`/`whyUse`/`requirements` grids, `BilingualSummary`, `faqs`, `relatedTools`, `matchingGuides`).

---

## 3. Existing Design Tokens & Hardcoded Values

### Semantic Tokens (`src/app/globals.css`)
- **Light (`:root`):** `--bg-canvas: #faf7f2`, `--bg-surface: #ffffff`, `--bg-elevated: #f2ede4`, `--bg-inverted: #1b1f1d`, `--text-primary: #1b1f1d`, `--text-secondary: #4a524e`, `--border-subtle: #e2ddd3`, `--border-strong: #c8c1b4`
- **Brand:** `--accent-primary: #0b6b4f`, `--accent-primary-hover: #08543e`, `--accent-soft: #e6f3ee`, `--accent-warm: #f5b83d`, `--accent-warm-soft: #fef5e1`, `--accent-warm-text: #6b4700`
- **Dark (`.dark`):** `--bg-canvas: #0f1412`, `--bg-surface: #161d1a`, `--bg-elevated: #1f2924`, `--accent-primary: #147a5b`, `--accent-link: #56d4aa`
- **Radius & Shadows:** `--radius-md: 0.75rem`, `--radius-lg: 1rem`, `--shadow-card`, `--shadow-card-hover`

### Hardcoded Colors & Styles Found
- `src/components/brand/DoclyLogo.tsx`: `#FAF7F2`, `#F5B83D`, `#0B6B4F`
- `src/components/hub/TaskChooser.tsx`: `text-[#1B1F1D]`
- `src/components/layout/Footer.tsx`: `bg-emerald-500`
- `src/components/monetization/WhatsAppChannelCta.tsx`: `border-emerald-500/30`, `bg-emerald-500/5`, `bg-emerald-600`, `hover:bg-emerald-700`
- `src/components/tools/CvBuilderTool.tsx`: `bg-white`, `text-slate-*`, `text-sky-800`, `border-sky-700`, `text-rose-*`, `bg-amber-500/10`, `#111827 !important`
- `src/app/tax/page.tsx` & `src/app/tax/[salary]/page.tsx`: `text-rose-600 dark:text-rose-400`, `text-emerald-700 dark:text-emerald-400`
- `src/components/tools/AggregateCalculatorTool.tsx` & `CgpaCalculatorTool.tsx`: `bg-emerald-600`, `bg-amber-500`, `text-amber-600`

---

## 4. What Looks Generic or Templated (Design Critique)

1. **Equal-weight rounded card repetition:** Every section (`hero`, `TaskChooser`, `ToolDirectory`, `samples`, `how-it-works`, `guides`, `privacy`, `about`) uses the same `.studio-card` `rounded-2xl` white box with identical border + shadow. Nothing has distinct editorial weight.
2. **SaaS-style rounded pills & badges everywhere:** Every card and shell header carries multiple pill badges (`A4 Print Sheet`, `Exact KB Target`, `PRIVATE IN-BROWSER TOOLS`, `300 DPI A4`, `85.6 × 54 mm`), creating visual noise on 360px mobile screens.
3. **Typography feels generic tech-startup:** `Plus Jakarta Sans` + `Inter` looks like a standard SaaS template rather than a warm, trustworthy Pakistani stationery/editorial utility.
4. **Homepage ordering buries real proof:** The strongest trust asset — the real before/after CNIC & Passport A4 output samples — sits **below** the hero, popular row, and entire tool directory.
5. **ToolDirectory hidden/accordion friction vs scannable hierarchy:** All tools currently live inside 3 equal-weight dropdown boxes that hide the actual tool list until clicked, while the Footer repeats all 17 tools again across two columns.
6. **ToolPageShell visual heaviness:** `studio-blueprint` + multiple pills + `01/02/03` boxed grid pushes the actual interactive tool workspace further down on mobile phones.
7. **Inconsistent semantic color usage:** Several newer components (`WhatsAppChannelCta`, `CvBuilderTool`, `/tax`, `AggregateCalculatorTool`) bypass CSS tokens and hardcode Tailwind `emerald`/`sky`/`rose`/`slate` colors.
8. **RTL polish:** Urdu blocks have `lang="ur" dir="rtl"`, but several layout spacings use directional `ml-`/`mr-`/`pl-`/`pr-` rather than logical `ms-`/`me-`/`ps-`/`pe-` properties.
