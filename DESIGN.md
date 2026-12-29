---
name: ReconcileX
description: Automated Financial Transaction Reconciliation Engine & Studio
colors:
  primary: "oklch(0.22 0.02 260)"
  primary-foreground: "oklch(0.98 0.008 80)"
  secondary: "oklch(0.945 0.014 80)"
  secondary-foreground: "oklch(0.24 0.02 260)"
  neutral-bg: "oklch(0.975 0.012 80)"
  neutral-fg: "oklch(0.20 0.018 260)"
  card: "oklch(0.992 0.006 80)"
  card-fg: "oklch(0.20 0.018 260)"
  muted: "oklch(0.94 0.014 80)"
  muted-fg: "oklch(0.47 0.02 258)"
  accent: "oklch(0.91 0.045 290)"
  accent-foreground: "oklch(0.22 0.02 260)"
  border: "oklch(0.885 0.016 80)"
  pastel-lavender: "oklch(0.915 0.048 290)"
  pastel-sky: "oklch(0.925 0.036 235)"
  pastel-sand: "oklch(0.935 0.028 78)"
  pastel-mauve: "oklch(0.92 0.032 335)"
  pastel-mist: "oklch(0.93 0.018 260)"
  match-exact: "oklch(0.44 0.15 152)"
  match-tolerance: "oklch(0.48 0.14 65)"
  match-unmatched: "oklch(0.48 0.19 24)"
  destructive: "oklch(0.48 0.19 24)"
typography:
  display:
    fontFamily: "'Instrument Serif', Georgia, 'Times New Roman', serif"
    fontSize: "3.25rem"
    fontWeight: 400
    fontStyle: "italic"
    lineHeight: 1.05
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "'Public Sans', ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.02em"
  title:
    fontFamily: "'Public Sans', ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "-0.01em"
  body:
    fontFamily: "'Public Sans', ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0em"
  label:
    fontFamily: "'Public Sans', ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.35
    letterSpacing: "0.02em"
  mono:
    fontFamily: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "0em"
rounded:
  sm: "6px"
  md: "10px"
  lg: "14px"
  xl: "18px"
  pill: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.pill}"
    padding: "8px 18px"
    height: "38px"
  button-secondary:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.secondary-foreground}"
    rounded: "{rounded.pill}"
    padding: "8px 16px"
    height: "36px"
  button-sm:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.md}"
    padding: "6px 12px"
    height: "32px"
  badge-exact:
    backgroundColor: "{colors.match-exact}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.pill}"
    padding: "2px 10px"
  badge-mismatch:
    backgroundColor: "{colors.match-tolerance}"
    textColor: "{colors.neutral-fg}"
    rounded: "{rounded.pill}"
    padding: "2px 10px"
  badge-missing:
    backgroundColor: "{colors.match-unmatched}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.pill}"
    padding: "2px 10px"
  card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.card-fg}"
    rounded: "{rounded.lg}"
    padding: "20px"
---

# ReconcileX Design System

<!-- impeccable:design-schema 2 -->

## Overview

ReconcileX pairs a **Warm Cream Editorial** (and **Night Ledger** dark) landing experience with a **Flat, High-Clarity Fintech Workspace**. Guests are welcomed with an italic serif headline and an animated sample matching preview showing 4 bank rows paired against 4 ledger rows (exact match, date mismatch, amount mismatch, and missing record). Once signed in, operators work inside flat, distraction-free tables and dashboards built for rapid financial inspection.

## Colors

All color tokens live in `frontend/src/styles.css` using `oklch` values. Components must consume semantic CSS variables (`bg-background`, `text-foreground`, `bg-card`, `border-border`, `bg-pastel-*`, `text-match-*`) rather than hard-coded `slate-*`, `indigo-*`, or hex colors.

### Core Canvas & Ink (Light: Warm Cream / Dark: Night Ledger)
- **Warm Cream Canvas** (`oklch(0.975 0.012 80)` / Dark: **Warm Charcoal** `oklch(0.18 0.012 70)`): Primary page ground across guest and authenticated views.
- **Paper Card Surface** (`oklch(0.992 0.006 80)` / Dark: **Charcoal Panel** `oklch(0.225 0.014 72)`): Flat operational cards, tables, modals, and floating pill navigation.
- **Charcoal Ink / Cream Text** (`oklch(0.20 0.018 260)` / Dark: `oklch(0.945 0.012 80)`): Primary text, headings, and primary action fills (`oklch(0.22 0.02 260)` / Dark: `oklch(0.935 0.012 80)`).
- **Muted Stone** (`oklch(0.47 0.02 258)` / Dark: `oklch(0.72 0.015 76)`): Secondary labels, table headers, helper text, and metadata (maintains ≥4.5:1 contrast in both modes).
- **Warm Hairline Border** (`oklch(0.885 0.016 80)` / Dark: `oklch(0.32 0.014 72)`): 1px boundaries for cards, pill bars, inputs, and table rows.
- **Soft Lavender Accent** (`oklch(0.915 0.048 290)` / Dark: `oklch(0.35 0.055 290)`): Subtle highlight accent (underline swash, secondary focus, non-semantic badges).

### Home-Page Pastel Cards (Home Page Only)
Soft pastels (and deep muted pastels in Night Ledger dark mode) are reserved for the tilted specimen cards on the guest home page. They deliberately avoid green, amber, and red hues so status colors remain unambiguous:
- **Lavender** (`oklch(0.915 0.048 290)` / Dark: `oklch(0.29 0.045 290)`)
- **Sky** (`oklch(0.925 0.036 235)` / Dark: `oklch(0.29 0.035 235)`)
- **Warm Sand** (`oklch(0.935 0.028 78)` / Dark: `oklch(0.30 0.028 78)`)
- **Dusty Mauve** (`oklch(0.92 0.032 335)` / Dark: `oklch(0.29 0.035 335)`)
- **Cool Mist** (`oklch(0.93 0.018 260)` / Dark: `oklch(0.28 0.018 260)`)

### Semantic Match Status (Strict Exclusivity)
- **Match Exact (Emerald)** (`oklch(0.44 0.15 152)` / Dark: `oklch(0.73 0.15 152)`): Applied solely to exact 1-to-1 matched transactions (`EXACT_MATCH`).
- **Match Tolerance / Mismatch (Amber)** (`oklch(0.48 0.14 65)` / Dark: `oklch(0.78 0.13 68)`): Applied solely to timing variances (`DATE_MISMATCH`) or amount variances (`AMOUNT_MISMATCH`).
- **Missing / Exception / Rejected (Red / Rose)** (`oklch(0.48 0.19 24)` / Dark: `oklch(0.71 0.17 24)`): Applied solely to unmatched records (`MISSING_IN_BANK`, `MISSING_IN_INTERNAL`, `UNEXPECTED_BANK_DEBIT`), rejected duplicate imports (`IMPORT_DUPLICATE_REJECTED`), and failed/error states.

### Named Rules
**The Semantic Sanctity Rule:** Green, amber, and red are used **exclusively** for match status and failed/rejected states. They are never used for decorative cards, role tags, or brand accents. **Single documented exception:** the live `"Engine Reachable"` status dot in `BackendHealthIndicator` uses the green indicator dot when the backend is reachable.

## Typography

- **Display Serif:** `'Instrument Serif', Georgia, 'Times New Roman', serif` — Italic display headline on the home page hero (`font-serif italic`).
- **UI Sans-Serif:** `'Public Sans', ui-sans-serif, system-ui, sans-serif` — Navigation, body copy, workspace titles, labels, and tables.
- **Financial & Monospace:** `'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace` — INR amounts, transaction IDs, rule orders, and SHA-256 hashes.

### Named Rules
**The Tabular Number Rule:** All financial amounts, counts, and percentages must render with `font-mono` / `tabular-nums`, right-aligned in data tables.

## Layout & Elevation

- **Guest Home Page (`/` when signed out):** Full-width canvas with a compact floating pill header (no sidebar), a centered italic serif hero headline with visible underline swash, an animated 4-vs-4 sample matching preview (stacked on mobile, respecting `prefers-reduced-motion`), and flat workspace/capability summaries below.
- **Authenticated Workspace (`ADMIN` / `VIEWER`):** Left sidebar navigation (`hidden` on guest home, collapsible on desktop, slide-out drawer on mobile) paired with flat, crisp bordered dashboards and dense data tables. Engine status appears once in the top header on every screen.
- **Elevation:** Operational cards and tables stay flat with `1px` borders (`border-border`). Only the home-page sample preview card and floating dialogs carry soft ambient shadows (`shadow-sm` / `shadow-lg`).

## Do's and Don'ts

### Do:
- **Do** use CSS custom properties and Tailwind `@theme` utilities from `frontend/src/styles.css` everywhere.
- **Do** keep tables, KPI strips, and authenticated dashboards flat, high-contrast, and easy to scan.
- **Do** test mobile viewports (`375px`) and both light/dark themes to ensure zero horizontal overflow or low-contrast text.

### Don't:
- **Don't** hard-code `slate-*`, `indigo-*`, or raw hex colors in components.
- **Don't** use green, amber, or red for non-match UI elements (such as role badges, health pills, or decorative cards).
- **Don't** invent metrics, benchmarks, or features not present in the codebase.
- **Don't** change API endpoints, auth storage rules (strict in-memory JWT), roles, or routing.
