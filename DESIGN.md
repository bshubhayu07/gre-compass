# GRE Compass — Design System (`DESIGN.md`)

**Theme Name:** Warm Study Desk  
**Design Mood:** Friendly, optimistic, approachable, hand-crafted, trustworthy.  
**Synthesis:** Inspired by the colorful modular clarity of Figma's editorial color blocks, Clay's warm tactile roundedness, and Notion's calm readable structure — blended into an original student-guide visual identity.

---

## 1. Color System

### Neutral Canvas & Surfaces
| Token | Light Mode ("Warm Paper") | Dark Mode ("Warm Night") | Usage |
| :--- | :--- | :--- | :--- |
| `--bg` | `#FBF7F0` | `#171513` | Global page background |
| `--surface` | `#FFFFFF` | `#211E1B` | Primary lifted cards & inputs |
| `--surface-warm` | `#F4EFE5` | `#2B2723` | Muted panels, table headers, subtle recesses |
| `--border` | `#E6DFD1` | `#3D3731` | Warm hairline borders |
| `--border-strong` | `#CFC4B0` | `#524A42` | Hover/interactive borders |
| `--ink` | `#1F1D1A` | `#F5F0E8` | Headings & primary body copy |
| `--ink-muted` | `#5B564D` | `#C4BBAE` | Secondary text, helper notes (`>= 6.5:1` contrast) |
| `--primary` | `#1F1D1A` | `#F5F0E8` | Primary CTA buttons (pill) |
| `--on-primary` | `#FBF7F0` | `#171513` | Text on primary buttons |

### Semantic Pillar Colors (Use With Purpose — Never Pure Decoration)
| Pillar / Meaning | Solid | Deep Ink (Light) | Soft Tint (Light) | Block (Light) | Deep Tint (Dark) | Text (Dark) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Learn / Safe** (Forest Mint) | `#1B7A57` | `#12563D` | `#DEF3E8` | `#CFEBD9` | `#183127` | `#8FE0BC` |
| **Universities / Target** (Cerulean Sky) | `#1F62B5` | `#154582` | `#DFECFC` | `#CCE1FA` | `#172B42` | `#9EC5FA` |
| **Loans / Warning** (Marigold Amber) | `#B86B00` | `#7C4600` | `#FEF0CE` | `#FCE4A6` | `#362811` | `#F9CE73` |
| **Ambitious / Required** (Terracotta Coral) | `#C4422E` | `#8F291A` | `#FDE5DF` | `#FBD3C9` | `#3A1F1B` | `#F6AA9C` |
| **Trust / Privacy / International** (Soft Iris) | `#5B4B9E` | `#3F3275` | `#ECE8FA` | `#DFD8F7` | `#292341` | `#C7BCFA` |

### Accessibility Contrast Rules
- Never place pale text on pale tints; always pair `*-tint` backgrounds with `*-ink` (light) or `*-text` (dark) tokens (`>= 4.5:1` WCAG AA).
- Never convey meaning through color alone — every pillar/status pill includes explicit text or an icon.

---

## 2. Typography
- **Display Font:** `Bricolage Grotesque` (weights `600`, `700`, `800`) — rounded, characterful, warm display voice for `h1`–`h3`, big stats, and the `GRE Compass` wordmark.
- **Body Font:** `Plus Jakarta Sans` (weights `400`, `500`, `600`, `700`) — clean, generous x-height for readable guides, tables, inputs, and calculators.
- **Delivery:** Self-hosted `.woff2` via `next/font/local` (zero external runtime network requests, CSP-safe, zero layout shift).

| Role | Size (mobile → desktop) | Weight | Line Height | Tracking |
| :--- | :--- | :--- | :--- | :--- |
| Display XL (Hero H1) | `2.25rem` → `3.75rem` | `800` | `1.06` | `-0.03em` |
| Page Title (H1) | `2rem` → `2.75rem` | `800` | `1.12` | `-0.025em` |
| Section Heading (H2) | `1.5rem` → `2rem` | `700` | `1.18` | `-0.02em` |
| Card Title (H3) | `1.125rem` → `1.375rem` | `700` | `1.28` | `-0.015em` |
| Body | `0.9375rem` → `1rem` | `400` | `1.6` | `0` |
| Small / Label | `0.8125rem` → `0.875rem` | `500–600` | `1.4` | `0` |
| Micro Pill | `0.75rem` | `600` | `1.2` | `0` |

Max prose measure: `68ch`–`74ch`. Prefer sentence case over tracked ALL-CAPS labels.

---

## 3. Shape, Spacing & Elevation
- **Radii:**
  - Buttons / Pills / Chips: `9999px` (pill)
  - Inputs & Controls: `14px` (`rounded-[14px]`)
  - Standard Cards: `22px` (`rounded-[22px]`)
  - Hero / Bento Feature Blocks: `28px` (`rounded-[28px]`)
- **Warm Layered Shadows (No Harsh Grey Drops):**
  - `--shadow-soft`: `0 1px 2px rgba(31, 29, 26, 0.04), 0 8px 24px -10px rgba(31, 29, 26, 0.08)`
  - `--shadow-hover`: `0 2px 4px rgba(31, 29, 26, 0.05), 0 18px 36px -14px rgba(31, 29, 26, 0.14)`
  - Dark mode swaps to subtle warm ring highlights (`inset 0 1px 0 rgba(255, 248, 235, 0.06)` + deep ambient shadow).
- **Layout Rhythm:** Asymmetric bento grids with varied card spans (e.g., 7/5 or 2-row tall hero block + stacked supporting cards), generous section breathing room (`py-12` to `py-16`), mobile-first single-column stacks.

---

## 4. Motion Rules
- Powered by `framer-motion`, wrapped in `<MotionConfig reducedMotion="user">`.
- **Single orchestrated hero reveal** on load (`opacity` + gentle `y`, `<= 0.55 s`).
- **Tactile micro-interactions:** springy button tap (`scale: 0.97`), subtle hover lift (`y: -3px`) on clickable cards, smooth accordion/disclosure height transitions, animated counters on live DB stats.
- **No** flashy bouncing loops, neon glows, or scattered scroll-triggered fade-ins on every paragraph.

---

## 5. Do's & Don'ts
- **Do:** Use pillar colors consistently (`Mint` = Learn/Safe, `Sky` = Universities/Target, `Marigold` = Loans/Warning, `Coral` = Ambitious/Required, `Iris` = Trust/Privacy/International).
- **Do:** Pair headings with organic, friendly inline SVG illustrations (no copyrighted artwork or external image URLs).
- **Do:** Keep copy warm, plain-language, sentence case, and honest (`"Not available"` rather than guesses).
- **Don't:** Use generic purple/pink gradients or uniform pure-white/slate grids of identical boxes.
- **Don't:** Color a single random word inside a headline just for flair.
- **Don't:** Append `→` to every link, or put ALL-CAPS tracked eyebrows above every heading.
- **Don't:** Use emojis as UI icons — use Lucide icons (`strokeWidth={2}`).
