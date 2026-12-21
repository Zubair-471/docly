# Docly Design System (`DESIGN.md`)

**Aesthetic:** Warm Editorial Utility — Pakistani stationery paper/ink warmth paired with Swiss grid restraint.  
**Design System Master:** [design-system/docly/MASTER.md](design-system/docly/MASTER.md)

---

## 1. Color Tokens (`src/app/globals.css`)

| Token | Light | Dark | Purpose |
|---|---|---|---|
| `--bg-canvas` | `#FAF7F2` | `#0F1412` | Warm paper / deep inkwell background |
| `--bg-surface` | `#FFFFFF` | `#161D1A` | Primary workspaces & cards |
| `--bg-elevated` | `#F2EDE4` | `#1F2924` | Input wells & subtle inset regions |
| `--text-primary` | `#1B1F1D` | `#F4F1EA` | Primary ink copy |
| `--text-secondary` | `#4A524E` | `#B8C4BE` | Supporting copy (`>= 4.5:1` AA) |
| `--accent-primary` | `#0B6B4F` | `#147A5B` | Deep green primary CTA & active tab |
| `--accent-link` | `#0B6B4F` | `#56D4AA` | Accessible text links |
| `--accent-warm` | `#E8A317` | `#F5B83D` | Sparingly used saffron accent |
| `--border-subtle` | `#E2DDD3` | `#2B3831` | 1px stationery divider |

---

## 2. Typography (`src/app/layout.tsx`)

- **Display / Headings (`--font-display`):** `Newsreader` (serif, `500/600/700`)
- **UI & Body (`--font-sans`):** `Inter` (`16px` base, `1.6` line-height)
- **Tabular Numbers & Meta (`--font-mono`):** `JetBrains Mono` (`tabular-nums`)
- **Urdu RTL (`--font-urdu`):** `Noto Nastaliq Urdu` (`lang="ur" dir="rtl"`, `line-height: 2.15`)

---

## 3. Core Components & Layout Rules

- **Header (`src/components/layout/Header.tsx`):** Sticky bar with 3 category dropdown menus (`PDF & Docs`, `Photo, ID & Career`, `Pakistan Finance`) + `Guides`, `Updates`, and `ThemeToggle`.
- **Homepage (`src/app/page.tsx`):** Asymmetric hero with 1-tap `TaskChooser`, quick-access strip, real before/after CNIC & Passport samples moved high, task-grouped `ToolDirectory`, featured guides, and privacy/maker block.
- **Directory (`src/components/hub/ToolDirectory.tsx`):** 5 task groups (`Photos & ID`, `PDF`, `Convert`, `Money & Pakistan`, `Study & Career`) with live search and compact rows (`title` + ~10-word summary + single Lucide icon).
- **Tool Shell (`src/components/layout/ToolPageShell.tsx`):** Breadcrumb, title, 3-step indicator, interactive workspace, quiet SEO/FAQ/guide sections below.
- **Footer (`src/components/layout/Footer.tsx`):** 3 columns (Brand, Popular & Hubs, Trust & Legal) — no duplicated 17-tool wall.

---

## 4. Do / Don't

- **Do:** Use Lucide SVG icons (`strokeWidth={1.75}`), `>= 44px` touch targets, `:focus-visible` outlines, logical CSS (`ms-`/`me-`/`ps-`/`pe-`), and `prefers-reduced-motion` support.
- **Don't:** Use neon glows, purple/rainbow gradients, glassmorphism, emoji icons, or jargon badges on directory rows.
