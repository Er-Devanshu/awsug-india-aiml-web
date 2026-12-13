<!-- doc {"title":"Brand tokens","tagline":"Every website colour in both themes, with contrast ratios and usage rules","section":"Brand","badges":[["status","confirmed","16A34A"],["themes","light and dark"],["updated","13 Dec 2026"]],"links":[["Brand kit","README.md"],["Logo kit","logo-kit/README.md"],["Site styles","../../app/styles/base.css"]]} -->
<!-- header: written by scripts/docs.mjs -->
<a id="top"></a>

<div align="center">

<img src="readme/banners/assets--brand--brand-tokens.svg" alt="Brand tokens. Every website colour in both themes, with contrast ratios and usage rules" width="100%">

![status: confirmed](https://img.shields.io/badge/status-confirmed-16A34A?style=for-the-badge)
![themes: light and dark](https://img.shields.io/badge/themes-light%20and%20dark-B05EF8?style=for-the-badge)
![updated: 13 Dec 2026](https://img.shields.io/badge/updated-13%20Dec%202026-0F1D36?style=for-the-badge)

<sub>[Project README](../../README.md) › [assets](../README.md) › [brand](README.md) › Brand tokens</sub>

[**Brand kit**](README.md) · [**Logo kit**](logo-kit/README.md) · [**Site styles**](../../app/styles/base.css)

</div>

<details>
<summary><b>📑 Table of contents</b></summary>

- [How the tokens work](#-how-the-tokens-work)
- [Light theme](#-light-theme)
- [Dark theme](#-dark-theme)
- [Logo colours on the site](#-logo-colours-on-the-site)
- [Contrast ratios](#-contrast-ratios)
- [Typography](#-typography)
- [Graphic motifs](#-graphic-motifs)
- [Usage rules](#-usage-rules)

</details>

---

<!-- /header -->

> The colours of the AWS User Group India AI/ML website, and how to use them. The values match [`app/styles/base.css`](../../app/styles/base.css), which is what the site runs on. If you change one, change the other.
>
> Status: **Confirmed** by the Product Owner. Light theme 8 Dec 2026, dark theme 13 Dec 2026. Updated 13 Dec 2026.

## 🧭 How the tokens work

- There are 11 colour tokens, one gradient and three logo colours. Each has a light and a dark value.
- The light theme is the default. The lamp in the header sets `data-theme="dark"` on the page, and the same tokens take their dark values.
- **Names describe the light theme.** In the dark theme `cream` is the navy page and `orange` is the violet accent.
- In CSS use `var(--color-cream)`. In Tailwind use `bg-cream`, `text-ink`, `border-sand` and so on.

<p align="right"><a href="#top">↑ back to top</a></p>

## 🌞 Light theme

Warm cream, charcoal and orange. No blue or purple.

| Swatch | Token | Hex | Use |
|:-:|---|---|---|
| ![](https://img.shields.io/badge/-%20%20%20-FBF6EF?style=flat-square) | `cream` | `#FBF6EF` | Page background, text on dark bands |
| ![](https://img.shields.io/badge/-%20%20%20-17130F?style=flat-square) | `ink` | `#17130F` | Headings and main text |
| ![](https://img.shields.io/badge/-%20%20%20-E6DCD0?style=flat-square) | `sand` | `#E6DCD0` | Borders and dividers |
| ![](https://img.shields.io/badge/-%20%20%20-14110F?style=flat-square) | `charcoal-950` | `#14110F` | Dark bands: KPI strip, featured quote, footer |
| ![](https://img.shields.io/badge/-%20%20%20-FFB877?style=flat-square) | `orange-300` | `#FFB877` | Defined, but only the dark value is used today |
| ![](https://img.shields.io/badge/-%20%20%20-FF9A3D?style=flat-square) | `orange-400` | `#FF9A3D` | Defined, but only the dark value is used today |
| ![](https://img.shields.io/badge/-%20%20%20-F27A1A?style=flat-square) | `orange-500` | `#F27A1A` | Brand accent: underlines, shapes, hover borders |
| ![](https://img.shields.io/badge/-%20%20%20-EA580C?style=flat-square) | `orange-600` | `#EA580C` | Focus ring, icons, badges |
| ![](https://img.shields.io/badge/-%20%20%20-C2410C?style=flat-square) | `orange-700` | `#C2410C` | Main button fill, links and accent text |
| ![](https://img.shields.io/badge/-%20%20%20-CFC6BC?style=flat-square) | `stone-300` | `#CFC6BC` | Defined, but only the dark value is used today |
| ![](https://img.shields.io/badge/-%20%20%20-5B5249?style=flat-square) | `stone-600` | `#5B5249` | Secondary text, such as menu links |
| | `--grad` | `#FFB066 → #F27A1A → #C2410C` | Brand gradient, such as the menu underline |

<p align="right"><a href="#top">↑ back to top</a></p>

## 🌙 Dark theme

Navy, violet and white, taken from the original logo.

| Swatch | Token | Hex | Use |
|:-:|---|---|---|
| ![](https://img.shields.io/badge/-%20%20%20-0F1C35?style=flat-square) | `cream` | `#0F1C35` | Page background |
| ![](https://img.shields.io/badge/-%20%20%20-F5F5F7?style=flat-square) | `ink` | `#F5F5F7` | Main text |
| ![](https://img.shields.io/badge/-%20%20%20-2C4070?style=flat-square) | `sand` | `#2C4070` | Borders and dividers |
| ![](https://img.shields.io/badge/-%20%20%20-0A1429?style=flat-square) | `charcoal-950` | `#0A1429` | Deepest bands: KPI strip, footer |
| ![](https://img.shields.io/badge/-%20%20%20-D3A6FF?style=flat-square) | `orange-300` | `#D3A6FF` | Light violet accent text on panels |
| ![](https://img.shields.io/badge/-%20%20%20-BC6BFC?style=flat-square) | `orange-400` | `#BC6BFC` | Solid violet card, large quote mark |
| ![](https://img.shields.io/badge/-%20%20%20-A45BF7?style=flat-square) | `orange-500` | `#A45BF7` | Violet accent for shapes and underlines |
| ![](https://img.shields.io/badge/-%20%20%20-BC6BFC?style=flat-square) | `orange-600` | `#BC6BFC` | Links, accent text, focus ring |
| ![](https://img.shields.io/badge/-%20%20%20-7638D6?style=flat-square) | `orange-700` | `#7638D6` | Main button fill with a white label |
| ![](https://img.shields.io/badge/-%20%20%20-CBD4E8?style=flat-square) | `stone-300` | `#CBD4E8` | Answer text in the Contact page FAQ |
| ![](https://img.shields.io/badge/-%20%20%20-B9C4DC?style=flat-square) | `stone-600` | `#B9C4DC` | Secondary text, such as menu links |
| | `--grad` | `#BC66FC → #A45BF7 → #7638D6` | Brand gradient |

`orange-400` and `orange-600` share one value here.

> [!NOTE]
> Two dark surfaces are written straight into the CSS and have no token: panels use `#16264A`, and small tags use `#1B2D55`.

<p align="right"><a href="#top">↑ back to top</a></p>

## 💡 Logo colours on the site

| Variable | Light | Dark | What it colours |
|---|---|---|---|
| `--logo-primary` | `#F27A1A` | `#8B4DE4` | Hexagon (gradient end), filament, small cloud |
| `--logo-accent` | `#FFB066` | `#BC66FC` | Hexagon (gradient start) |
| `--logo-line` | `#17130F` | `#F8F8FA` | Bulb, rays and clouds |

Two classes in `app/styles/home.css` adjust these values:

| Class | Where | Light | Dark |
|---|---|---|---|
| `.logo-bold` | Small logo marks | Primary `#EA580C`, accent `#F59A3C` | Primary `#8B4DE4`, accent `#BC66FC` |
| `.logo-on-dark` | Logo on a dark surface | Primary `#F7892B`, accent `#FFB066`, line `#FFF6EA` | Same three colours as the table above |

The hero note uses a single light violet, `#D3A6FF`, in the dark theme. The original purple-on-navy artwork ([`logo-official.png`](logo-official.png)) is a reference and is not shown on the site.

<p align="right"><a href="#top">↑ back to top</a></p>

## 🔍 Contrast ratios

WCAG AA needs 4.5:1 for normal text and 3:1 for large text (24 px and up, or 18.66 px bold and up) and for icons. Ratios in **bold** are too low for normal text. All were calculated with the WCAG 2.x formula on 13 Dec 2026.

**Light theme**

| Colours | Ratio | Allowed for |
|---|---|---|
| ink on cream | 17.19 | Everything |
| stone-600 on cream | 7.11 | Secondary text |
| orange-700 on cream | 4.82 | Text and links |
| orange-600 on cream | **3.31** | Large text, icons and focus rings only |
| orange-500 on cream | **2.58** | Decoration only, never text |
| white on orange-700 | 5.18 | Button labels |
| white on orange-600 | **3.56** | Large or bold large labels only |
| cream on charcoal-950 | 17.49 | Everything on dark bands |
| stone-300 on charcoal-950 | 11.15 | Secondary text on dark bands |
| orange-300 on charcoal-950 | 11.08 | Accent text on dark bands |
| orange-400 on charcoal-950 | 8.90 | Accent text on dark bands |
| orange-500 on charcoal-950 | 6.78 | Accent text on dark bands |
| charcoal-950 on orange-500 | 6.78 | Text on solid orange |

**Dark theme**

| Colours | Ratio | Allowed for |
|---|---|---|
| ink on cream | 15.58 | Everything |
| stone-600 on cream | 9.69 | Secondary text |
| stone-300 on cream | 11.41 | Secondary text |
| orange-300 on cream | 8.62 | Accent text |
| orange-600 on cream | 5.37 | Links, accent text, focus rings |
| orange-500 on cream | **4.38** | Large text, icons and shapes only |
| orange-700 on cream | **2.67** | Button fill only, never text |
| white on orange-700 | 6.35 | Button labels |
| charcoal-950 on orange-400 | 5.81 | Text on solid violet |
| ink on charcoal-950 | 16.84 | Everything on dark bands |
| orange-500 on charcoal-950 | 4.73 | Accent text on dark bands |
| ink on panel `#16264A` | 13.68 | Everything on panels |
| stone-300 on panel `#16264A` | 10.01 | Secondary text on panels |
| orange-300 on panel `#16264A` | 7.56 | Accent text on panels |
| orange-600 on panel `#16264A` | 4.71 | Accent text on panels |
| orange-300 on tag `#1B2D55` | 6.87 | Tag labels |
| orange-600 on tag `#1B2D55` | **4.28** | Large text and icons only |

<p align="right"><a href="#top">↑ back to top</a></p>

## 🔤 Typography

| | |
|---|---|
| **Typeface** | Inter (open licence), self-hosted by Next.js, Latin subset, `font-display: swap` |
| **Fallback** | `system-ui, -apple-system, "Segoe UI", Roboto, sans-serif` |
| **Logo wordmark** | Bold for "AWS", Light for "User Groups", Regular for "India AI/ML" |

<p align="right"><a href="#top">↑ back to top</a></p>

## ✨ Graphic motifs

- Rounded hexagon outline: orange in the light theme, violet in the dark theme
- Line-art light bulb with rays, dark lines on light and light lines on dark
- Line-art clouds and plus-sign sparkles
- Dotted maps and dot grids, such as the world map in the home KPI strip

<p align="right"><a href="#top">↑ back to top</a></p>

## 📐 Usage rules

- Check a colour change in **both** themes.
- Logos, icons and social images: [`logo-kit/`](logo-kit/README.md). Nine colourways: [`logo-kit/colourways/`](logo-kit/colourways/README.md).
- Never stretch, rotate, add effects to, or recolour the logo outside these tokens and the kit's colourways.
- The AWS logo may appear in limited ways, as in the home hero photo (Product Owner, 11 Dec 2026); don't use it as our own logo or mark. See [`aws-official/`](aws-official/README.md).
- The group name uses "AWS" in plain text. Confirm with the group's AWS community contact that this follows the AWS User Group programme's brand rules (**Assumed**).

<!-- footer: written by scripts/docs.mjs -->
---

<div align="center">

<img src="readme/footer.svg" alt="" width="100%">

**Made with 💜 by the AWS User Group India AI/ML community**

<sub><a href="#top">↑ back to top</a> · <a href="../../README.md">Project README</a></sub>

</div>
