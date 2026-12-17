# Docly Design System (`DESIGN.md`)

**Brand:** Docly — *"Documents, sorted."*  
**Hero Sub-line:** *"Fix photos, PDFs and forms in seconds. Your files never leave your phone."*  
**Audience:** Pakistani students, job applicants, and freelancers on mid-range Android phones and desktops.

---

## 1. Color Tokens (CSS Variables in `src/app/globals.css`)

Light theme is the default; `.dark` supports optional system/user dark mode via `ThemeProvider`.

| Token | Light Mode | Dark Mode | Purpose & Contrast Notes |
| --- | --- | --- | --- |
| `--bg-canvas` | `#FAF7F2` | `#0F1412` | Primary page background (warm off-white paper) |
| `--bg-surface` | `#FFFFFF` | `#161D1A` | Cards, panels, modals, header/footer |
| `--bg-elevated` | `#F2EDE4` | `#1F2924` | Input wells, tabs, secondary chips |
| `--border-subtle` | `#E2DDD3` | `#2B3831` | 1px card and divider borders |
| `--border-strong` | `#C8C1B4` | `#3E5046` | Dashed dropzone & hover borders |
| `--text-primary` | `#1B1F1D` | `#F4F1EA` | Headings & primary body copy (`16px` min) |
| `--text-secondary` | `#4A524E` | `#B8C4BE` | Supporting descriptions & captions (WCAG AAA on light/dark) |
| `--accent-primary` | `#0B6B4F` | `#147A5B` | Solid primary button fill with `#FFFFFF` text (`>= 4.7:1`) |
| `--accent-primary-hover` | `#08543E` | `#0E6148` | Primary button hover fill |
| `--accent-link` | `#0B6B4F` | `#56D4AA` | Text links, icons & numeric highlights (AA/AAA on surfaces) |
| `--accent-warm` | `#F5B83D` | `#F5B83D` | Warm yellow accent fill (`#1B1F1D` text) & logo corner fold |
| `--status-success` / `-bg` | `#0B6B4F` / `#E6F3EE` | `#6EE7B7` / `rgba(16,185,129,0.16)` | Ready/export confirmations |
| `--status-warning` / `-bg` | `#854D0E` / `#FEF9C3` | `#FCD34D` / `rgba(245,184,61,0.16)` | Portal advisories & vector PDF notes |
| `--status-error` / `-bg` | `#B91C1C` / `#FEE2E2` | `#FCA5A5` / `rgba(239,68,68,0.16)` | Validation alerts (`role="alert"`) |

---

## 2. Typography (Self-Hosted via `next/font/google`)

- **Display / Headings (`--font-display`):** `Plus Jakarta Sans` (`600`, `700`, `800`)
- **Body (`--font-sans`):** `Inter` — `16px` minimum root & body size (`line-height: 1.6`)
- **Numbers & Slabs (`--font-mono`):** `JetBrains Mono` (`preload: false`, paired with `.tabular-nums`)
- **Urdu Labels (`--font-urdu`):** `Noto Nastaliq Urdu` (`400`, `700`, `preload: false`, `dir="rtl" lang="ur"`, `line-height: 2.15`)

---

## 3. Shape, Motion & Spacing Rules

- **Radius:** `--radius-md` (`12px` / `rounded-xl`) for buttons, inputs, and inner tiles; `--radius-lg` (`16px` / `rounded-2xl`) for cards and tool panels.
- **Elevation:** Soft neutral shadows (`--shadow-card`, `--shadow-card-hover`); no neon glows, no heavy blur glassmorphism, no background dot grids.
- **Touch Targets:** Interactive buttons, tabs, inputs, and sticky mobile actions enforce `min-h-11` (`44px`) minimum height for thumb reach at `360px+` widths.
- **Motion:** Subtle `150ms–160ms` transitions and a single `160ms` checkmark pop (`.docly-check-pop`), completely disabled under `@media (prefers-reduced-motion: reduce)`.

---

## 4. Brand Assets & Reusable Components

- **Brand Config:** [`src/lib/brand.ts`](src/lib/brand.ts) (`BRAND.name`, `BRAND.motto`, `BRAND.url`, `BRAND.email`)
- **Logos & Icons (`/public/brand/`):** `logo-light.svg`, `logo-dark.svg`, `icon-light.svg`, `icon-dark.svg`, `favicon.ico`, `apple-touch-icon.png` (`180×180`), `icon-192.png`, `icon-512.png`, `og-default.png` (`1200×630`), rendered inline via [`DoclyLogo.tsx`](src/components/brand/DoclyLogo.tsx).
- **UI Primitives (`src/components/ui/primitives.tsx`):** `DoclyButton`, `DoclyCard`, `UploadDropZone`, `StepIndicator`, `DoclyToast`, `DoclyModal`, `DoclyInput`, `DoclyTabs`.
- **Tool UX Patterns:** [`ToolPageShell.tsx`](src/components/layout/ToolPageShell.tsx) (3-step `01 Upload · 02 Adjust · 03 Download` header), [`MobileStickyDownloadBar.tsx`](src/components/tools/MobileStickyDownloadBar.tsx), [`WhatsAppShareButton.tsx`](src/components/tools/WhatsAppShareButton.tsx), [`use-tool-prefs.ts`](src/lib/use-tool-prefs.ts), and [`tool-storage.ts`](src/lib/tool-storage.ts).
