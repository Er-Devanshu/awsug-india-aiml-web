<!-- banner -->
<!-- title: Brand tokens -->
<a id="brand-tokens"></a>

<p align="center"><img src="readme/banners/assets--brand--brand-tokens.svg" alt="Brand tokens" width="100%"></p>

> **Single source of truth** for the colours of AWS User Group India AI/ML. Website code, designs and social graphics all use these values.
>
> Updated 2026-12-07 · Status: **Proposed** (colours measured from the official logo; Devanshu may replace them with official values)

## Contents
- [Core brand colours](#core-brand-colours)
- [Interface palette](#interface-palette)
- [Contrast ratios](#contrast-ratios)
- [Typography](#typography)
- [Graphic motifs](#graphic-motifs)
- [Usage rules](#usage-rules)

## Core brand colours

| Swatch | Token | Hex | Role in the logo |
|:-:|---|---|---|
| ![](https://img.shields.io/badge/-%20%20%20-0F1D36?style=flat-square) | `navy-900` | `#0F1D36` | Background |
| ![](https://img.shields.io/badge/-%20%20%20-9050E8?style=flat-square) | `purple-500` | `#9050E8` | "User Groups", "India AI/ML", hexagon, dot pattern |
| ![](https://img.shields.io/badge/-%20%20%20-B05EF8?style=flat-square) | `purple-400` | `#B05EF8` | Hexagon highlight, bulb stem |
| ![](https://img.shields.io/badge/-%20%20%20-FFFFFF?style=flat-square) | `white` | `#FFFFFF` | "AWS" wordmark, line art, sparkles |

Hex values were measured from `logo-official.png` (1254 × 1254). The colour roles are **Confirmed**; the exact hex values are **Assumed** until official codes are supplied.

## Interface palette

| Token | Hex | Use |
|---|---|---|
| `--navy-950` | `#0A1428` | Page background (deepest) |
| `--navy-900` | `#0F1D36` | Main background (logo navy) |
| `--navy-800` | `#16264A` | Cards, header on scroll |
| `--navy-700` | `#24355C` | Borders, dividers on dark |
| `--purple-700` | `#6D28D9` | Purple text and links on light backgrounds |
| `--purple-600` | `#7C3AED` | Primary button hover |
| `--purple-500` | `#9050E8` | Primary button, brand accents, large display text |
| `--purple-400` | `#B05EF8` | Highlights, focus ring on dark |
| `--purple-300` | `#C99BFA` | Links and small purple text on dark |
| `--purple-50` | `#F5F3FF` | Light section background |
| `--white` | `#FFFFFF` | Text on dark, light background |
| `--slate-300` | `#B8C2D9` | Secondary text on dark |
| `--slate-600` | `#4A5570` | Secondary text on light |
| `--success` | `#4ADE80` on dark / `#15803D` on light | "Online", success states |
| `--warning` | `#FBBF24` on dark / `#B45309` on light | Notices |
| `--danger` | `#F87171` on dark / `#B91C1C` on light | "Cancelled", errors |

## Contrast ratios

WCAG AA needs 4.5:1 for normal text and 3:1 for large text (≥ 24 px or ≥ 18.66 px bold).
| Foreground on background | Ratio | Allowed for |
|---|---|---|
| white on navy-900 | 16.81 | Everything |
| slate-300 on navy-900 | 9.41 | Body and secondary text |
| purple-300 on navy-900 | 7.65 | Links, small purple text |
| purple-400 on navy-900 | 4.64 | Text OK; focus rings |
| **purple-500 on navy-900** | **3.60** | **Large text and icons only** (e.g. "User Groups" display) |
| white on navy-800 | 14.89 | Everything |
| purple-300 on navy-800 | 6.77 | Links in cards |
| white on purple-500 (button) | 4.67 | Button labels |
| white on purple-600 (hover) | 5.70 | Button labels |
| navy-900 on white | 16.81 | Everything |
| slate-600 on white | 7.43 | Secondary text |
| purple-700 on white | 7.10 | Links on light |
| purple-500 on white | 4.67 | Text OK, prefer purple-700 for links |
| success/warning/danger dark variants on navy-900 | 9.65 / 10.07 / 6.08 | Badges |
| success/warning/danger light variants on white | 5.02 / 5.02 / 6.47 | Badges |

Ratios were calculated with the WCAG 2.x formula, not estimated.

## Typography

| | |
|---|---|
| **Typeface** | Inter (open licence), self-hosted, Latin subset, `font-display: swap` |
| **Fallback** | `system-ui, -apple-system, "Segoe UI", Roboto, sans-serif` |
| **Wordmark** | Bold for "AWS", Light for "User Groups", Regular for "India AI/ML" |

## Graphic motifs
- Rounded hexagon outline in purple
- White line-art lightbulb with a purple accent and rays
- White line-art clouds and plus-sign sparkles
- Fading purple dot grid

## Usage rules
- Logos, icons and social images: [`logo-kit/`](logo-kit/README.md). Nine colourways: [`logo-kit/colourways/`](logo-kit/colourways/README.md).
- Never stretch, rotate, add effects to, or recolour the logo outside these tokens.
- The official AWS logo is **not** used until AWS gives written permission. See [`aws-official/`](aws-official/README.md).
- The group name uses "AWS" in plain text. Confirm with the group's AWS community contact that this follows the AWS User Group programme's brand rules (**Assumed**).

<p align="center"><img src="readme/footer.svg" alt="" width="100%"></p>
