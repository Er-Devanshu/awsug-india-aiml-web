<!-- banner -->
<!-- title: Brand tokens -->
<a id="brand-tokens"></a>

<p align="center"><img src="readme/banners/assets--brand--brand-tokens.svg" alt="Brand tokens" width="100%"></p>

> **Single source of truth** for the colours of AWS User Group India AI/ML. Website code, designs and social graphics all use these values.
>
> Updated 2026-12-11 · Status: **Confirmed** for the website: warm cream, charcoal and orange, no blue or purple (Devanshu, 8 Dec 2026). Since 13 Dec 2026 that is the **light** theme; the header lamp switches to a **dark** theme in the logo's navy and violet (Devanshu). The values match `app/styles/base.css`.

## Contents
- [Core brand colours](#core-brand-colours)
- [Interface palette](#interface-palette)
- [Contrast ratios](#contrast-ratios)
- [Typography](#typography)
- [Graphic motifs](#graphic-motifs)
- [Usage rules](#usage-rules)

## Core brand colours

The website uses the logo in its orange colourway: the logo art takes its colours from CSS variables (`--logo-primary` `#F27A1A`, `--logo-accent` `#FFB066`, `--logo-line` `#17130F`, or cream lines on dark via `.logo-on-dark`). The original purple-on-navy artwork (`logo-official.png`) stays in the logo kit for reference only and is not used on the site.

| Swatch | Token | Hex | Role |
|:-:|---|---|---|
| ![](https://img.shields.io/badge/-%20%20%20-F27A1A?style=flat-square) | `orange-500` | `#F27A1A` | Logo primary, brand accent |
| ![](https://img.shields.io/badge/-%20%20%20-FFB066?style=flat-square) | `logo-accent` | `#FFB066` | Logo highlight, warm glows |
| ![](https://img.shields.io/badge/-%20%20%20-17130F?style=flat-square) | `ink` | `#17130F` | Logo line art on light |
| ![](https://img.shields.io/badge/-%20%20%20-FBF6EF?style=flat-square) | `cream` | `#FBF6EF` | Logo line art on dark, page background |

## Interface palette

Tailwind names are `--color-<token>` (e.g. `bg-cream`, `text-orange-700`).

| Swatch | Token | Hex | Use |
|:-:|---|---|---|
| ![](https://img.shields.io/badge/-%20%20%20-FBF6EF?style=flat-square) | `cream` | `#FBF6EF` | Page background, light sections, text on dark |
| ![](https://img.shields.io/badge/-%20%20%20-17130F?style=flat-square) | `ink` | `#17130F` | Headings and body text on light |
| ![](https://img.shields.io/badge/-%20%20%20-E6DCD0?style=flat-square) | `sand` | `#E6DCD0` | Borders and dividers on light |
| ![](https://img.shields.io/badge/-%20%20%20-14110F?style=flat-square) | `charcoal-950` | `#14110F` | Dark bands (KPI strip, footer), dark cards |
| ![](https://img.shields.io/badge/-%20%20%20-26201C?style=flat-square) | `charcoal-800` | `#26201C` | Raised surfaces on dark |
| ![](https://img.shields.io/badge/-%20%20%20-FFB877?style=flat-square) | `orange-300` | `#FFB877` | Small accent text on dark |
| ![](https://img.shields.io/badge/-%20%20%20-FF9A3D?style=flat-square) | `orange-400` | `#FF9A3D` | Highlights, gradient start |
| ![](https://img.shields.io/badge/-%20%20%20-F27A1A?style=flat-square) | `orange-500` | `#F27A1A` | Brand accent, icons, logo primary |
| ![](https://img.shields.io/badge/-%20%20%20-EA580C?style=flat-square) | `orange-600` | `#EA580C` | Gradient end, focus ring |
| ![](https://img.shields.io/badge/-%20%20%20-C2410C?style=flat-square) | `orange-700` | `#C2410C` | Primary button, links on light |
| ![](https://img.shields.io/badge/-%20%20%20-CFC6BC?style=flat-square) | `stone-300` | `#CFC6BC` | Secondary text on dark |
| ![](https://img.shields.io/badge/-%20%20%20-5B5249?style=flat-square) | `stone-600` | `#5B5249` | Secondary text on light |
| ![](https://img.shields.io/badge/-%20%20%20-4A423B?style=flat-square) | `stone-700` | `#4A423B` | Body text on light panels |
| | `--grad` | `#FFB066 → #F27A1A → #C2410C` | Brand gradient (icon tiles, highlights) |

No blue or purple in the light theme.

### Dark theme (lamp off)

Sampled from the original logo. The CSS token names stay the same, so `cream` is the navy page and `orange` is the violet accent.

| Token | Dark value | Use |
|---|---|---|
| `cream` | `#0F1C35` | Page background |
| `charcoal-950` | `#0A1429` | Deepest bands |
| `charcoal-800` | `#16264A` | Panels |
| `sand` | `#2C4070` | Borders |
| `ink` | `#F5F5F7` | Main text |
| `stone-600` | `#B9C4DC` | Secondary text |
| `orange-500` | `#A45BF7` | Violet, large accents |
| `orange-600` | `#BC6BFC` | Accent text, focus ring |
| `orange-700` | `#7638D6` | Button fill, white label |
| `--grad` | `#BC66FC → #A45BF7 → #7638D6` | Gradient |

## Contrast ratios

WCAG AA needs 4.5:1 for normal text and 3:1 for large text (≥ 24 px or ≥ 18.66 px bold).
| Foreground on background | Ratio | Allowed for |
|---|---|---|
| ink on cream | 17.19 | Everything |
| stone-600 on cream | 7.11 | Secondary text |
| orange-700 on cream | 4.82 | Text and links on light |
| **orange-600 on cream** | **3.31** | **Large text, icons and focus rings only** |
| **orange-500 on cream** | **2.58** | **Decoration only** (underlines, shapes), never text |
| white on orange-700 (primary button) | 5.18 | Button labels |
| **white on orange-600** | **3.56** | **Large or bold labels only** |
| cream on charcoal-950 | 17.49 | Everything |
| stone-300 on charcoal-950 | 11.15 | Secondary text on dark |
| orange-300 on charcoal-950 | 11.08 | Accent text on dark |
| orange-400 on charcoal-950 | 8.90 | Accent text on dark |
| orange-500 on charcoal-950 | 6.78 | Text OK on dark |
| cream on charcoal-800 | 14.96 | Everything |
| orange-300 on charcoal-800 | 9.48 | Accent text in cards |

Ratios were calculated with the WCAG 2.x formula, not estimated.

## Typography

| | |
|---|---|
| **Typeface** | Inter (open licence), self-hosted, Latin subset, `font-display: swap` |
| **Fallback** | `system-ui, -apple-system, "Segoe UI", Roboto, sans-serif` |
| **Wordmark** | Bold for "AWS", Light for "User Groups", Regular for "India AI/ML" |

## Graphic motifs
- Rounded hexagon outline in orange
- Line-art lightbulb with an orange accent and rays (ink on light, cream on dark)
- Line-art clouds and plus-sign sparkles
- Dotted maps and dot grids in orange and gold (the KPI world map, the About India map)

## Usage rules
- Logos, icons and social images: [`logo-kit/`](logo-kit/README.md). Nine colourways: [`logo-kit/colourways/`](logo-kit/colourways/README.md).
- Never stretch, rotate, add effects to, or recolour the logo outside these tokens.
- The AWS logo may appear in limited ways, as in the home hero photo (Devanshu, 11 Dec 2026); don't use it as our own logo or mark. See [`aws-official/`](aws-official/README.md).
- The group name uses "AWS" in plain text. Confirm with the group's AWS community contact that this follows the AWS User Group programme's brand rules (**Assumed**).

<p align="center"><img src="readme/footer.svg" alt="" width="100%"></p>
