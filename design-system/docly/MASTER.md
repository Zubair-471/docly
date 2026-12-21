# Docly Design System — Warm Editorial Utility (`MASTER.md`)

**Chosen Direction:** Warm Editorial Utility (Minimalism & Swiss editorial grid + warm Pakistani stationery paper/ink craft).  
**Override Justification:** The automated `--design-system` generator suggested a lavender (`#8B5CF6`) Neumorphism wellness palette. That conflicts with Docly's identity (trustworthy document/finance utility, high-contrast mid-range Android readability, and strict anti-purple/anti-soft-blob rules). Instead, we adopt **Minimalism & Swiss Style** + **News Editorial** typography paired with our warm paper & deep-green palette.

---

## 1. Color Palette (Light & Purposeful Dark)

| Token | Light (`:root`) | Dark (`.dark`) | Role |
|---|---|---|---|
| `--bg-canvas` | `#FAF7F2` | `#0F1412` | Warm paper / deep inkwell page canvas |
| `--bg-surface` | `#FFFFFF` | `#161D1A` | Primary card / workspace surface |
| `--bg-elevated` | `#F2EDE4` | `#1F2924` | Input wells, inset toolbars, secondary bands |
| `--text-primary` | `#1B1F1D` | `#F4F1EA` | High-contrast ink text (`>= 12:1`) |
| `--text-secondary` | `#4A524E` | `#B8C4BE` | Supporting copy (`>= 4.5:1` AA guaranteed) |
| `--border-subtle` | `#E2DDD3` | `#2B3831` | Crisp 1px stationery rule |
| `--border-strong` | `#C8C1B4` | `#3E5046` | Active borders & focus-adjacent framing |
| `--accent-primary` | `#0B6B4F` | `#147A5B` | Brand deep green (primary CTAs, active tabs) |
| `--accent-link` | `#0B6B4F` | `#56D4AA` | Accessible text links & highlights |
| `--accent-warm` | `#E8A317` | `#F5B83D` | Sparingly used saffron accent (task highlights) |
| `--accent-warm-soft` | `#FEF5E1` | `rgba(245,184,61,0.16)` | Warm callout fill |
| `--accent-warm-text` | `#6B4700` | `#FCD34D` | High-contrast text on warm fill |

**Hard constraints:** No purple/pink/rainbow gradients, no neon glows, no glassmorphism, no decorative floating shapes.

---

## 2. Typography (Self-Hosted via `next/font/google`)

- **Display / Headings (`--font-display`):** `Newsreader` (editorial serif, weights `500`, `600`, `700`) — warm, authoritative, non-SaaS character.
- **UI & Body (`--font-sans`):** `Inter` (clean neutral sans, `16px` base, `1.6` line-height) for crisp numbers, forms, and mid-range Android legibility.
- **Tabular / Code (`--font-mono`):** `JetBrains Mono` (`tabular-nums` for KB, PKR, tax slabs, dates).
- **Urdu RTL (`--font-urdu`):** `Noto Nastaliq Urdu` (`lang="ur" dir="rtl"`, `line-height: 2.15`, `preload: false`).

---

## 3. Layout, Rhythm & Anti-"AI Look" Rules

- **Left-aligned hierarchy:** Headlines, section intros, and tool metadata align left (`text-start`).
- **Varied visual weight:** Replace uniform card grids with one featured interactive block above the fold, real before/after product output proof, and a compact categorized directory with concise rows.
- **Compact card copy:** Tool title + max ~10-word plain description + single Lucide icon (`strokeWidth={1.75}`). No keyword stuffing or jargon badges on directory items.
- **Touch & Motion:** All interactive targets `>= 44px`, `cursor: pointer`, transitions `<= 180ms` using `transform`/`opacity` only, full `@media (prefers-reduced-motion: reduce)` support, and logical CSS (`ms-*`, `me-*`, `ps-*`, `pe-*`) for RTL safety.

---

## 4. Pre-Delivery Checklist
- [ ] No emojis as icons (Lucide SVG, uniform stroke weight)
- [ ] `cursor-pointer` on all clickable elements
- [ ] Smooth transitions `<= 200ms` & `prefers-reduced-motion` respected
- [ ] Text contrast `>= 4.5:1` in both Light and Dark themes
- [ ] Visible keyboard `:focus-visible` ring (`2px solid var(--accent-primary)`)
- [ ] No horizontal overflow or badge clipping at `360px`, `768px`, `1024px`, `1440px`, and `200%` zoom
- [ ] RTL Urdu (`lang="ur" dir="rtl"`) rendered cleanly with logical CSS properties
