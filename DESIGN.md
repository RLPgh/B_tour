# DESIGN.md — BioTour Design System (3-Layer Tokens & Anti-Slop Contract)

## 1. Visual Direction & Brand Authority

BioTour uses the official **Agencia Maun** territorial visual identity for the Biobío Province: deep forest moss (`#212C02`), native green (`#4D6D48`), sunrise orange (`#ED832B`), natural cream (`#FCFDDE`), terracotta (`#6B372C`), and river sky (`#7BACCE`). Typography pairs **`Oswald`** (condensed display headings, web equivalent to *Roc Grotesk Compressed*) with **`Quicksand`** (high-legibility geometric body).

---

## 2. Three-Layer Token Architecture

### Layer 1 — Primitive Tokens (Raw Scales)
- **Color primitives:**
  - `--p-moss-950: #182002` · `--p-moss-900: #212c02` · `--p-moss-800: #314104`
  - `--p-forest-600: #4d6d48` · `--p-forest-700: #3c5738`
  - `--p-orange-500: #ed832b` · `--p-orange-400: #f39644`
  - `--p-cream-100: #fcfdde` · `--p-cream-50: #f7f8f3` · `--p-canvas: #f3f5ee`
  - `--p-terracotta-700: #6b372c` · `--p-sky-400: #7bacce` · `--p-sky-800: #245775`
  - `--p-gold-focus: #d4a017`
  - `--p-rating-5: #4d6d48` · `--p-rating-4: #55772f` · `--p-rating-3: #8a6d12` · `--p-rating-2: #a2561a` · `--p-rating-1: #8f3b2e`
- **Spacing scale (4px base):** `--space-1: 4px`, `--space-2: 8px`, `--space-3: 12px`, `--space-4: 16px`, `--space-5: 20px`, `--space-6: 24px`, `--space-8: 32px`.
- **Radius scale:** `--radius-sm: 8px`, `--radius-md: 12px`, `--radius-lg: 20px`, `--radius-pill: 999px`.

### Layer 2 — Semantic Tokens (Role & Intent)
- `--color-bg-page: var(--p-canvas)`
- `--color-bg-surface: #ffffff`
- `--color-bg-header: var(--p-moss-900)`
- `--color-text-primary: #1f260c`
- `--color-text-muted: #555f44`
- `--color-text-on-dark: var(--p-cream-100)`
- `--color-action-primary-bg: var(--p-orange-500)`
- `--color-action-primary-hover: var(--p-orange-400)`
- `--color-action-primary-fg: var(--p-moss-900)` *(WCAG 5.5:1 normal / 6.7:1 hover)*
- `--color-action-secondary-bg: var(--p-forest-600)`
- `--color-action-secondary-fg: #ffffff` *(WCAG 5.8:1)*
- `--color-focus-ring: var(--p-gold-focus)` *(3px solid, 2px offset)*

### Layer 3 — Component Tokens (Scoped Bindings)
- `--header-height: 75px`
- `--touch-target-min: 48px` *(exceeds WCAG 2.2 AA 44px touch guidance for rural/senior users)*
- `--card-border: 1px solid #e1e5d6`
- `--card-shadow: 0 1px 3px rgba(33, 44, 2, 0.05), 0 4px 12px rgba(33, 44, 2, 0.04)`
- `--motion-fast: 140ms ease` · `--motion-base: 180ms ease`

---

## 3. Anti-Slop & Motion Discipline

- **Banned patterns:** No rounded pill bars stacked above the navbar, no purple/indigo AI gradients, no neon glassmorphism, no Lorem Ipsum, no hover-only primary actions, no color-only status indicators.
- **GPU-only motion:** Animate only `transform` and `opacity` (never `width`, `height`, `top`, `left`).
- **Reduced motion:** Mandatory `@media (prefers-reduced-motion: reduce)` disabling non-essential transitions and smooth scrolling.
- **WCAG 2.2 AA floor:** Skip-to-main-content link, semantic landmarks (`header`, `nav`, `main`, `footer`), `>= 4.5:1` text contrast, `>= 3:1` focus indicator, `0` horizontal overflow across `375px`, `768px`, and `1440px`.
