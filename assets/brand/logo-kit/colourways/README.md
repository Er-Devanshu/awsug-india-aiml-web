<!-- doc {"title":"Logo colourways","tagline":"One logo in four colour sets, and when to use each","section":"Brand","badges":[["status","proposed","B45309"],["colourways","4"],["made","7 Dec 2026"]],"links":[["Logo kit","../README.md"],["Brand tokens","../../brand-tokens.md"],["Default logo","purple-original/README.md"]]} -->
<!-- header: written by scripts/docs.mjs -->
<a id="top"></a>

<div align="center">

<img src="../../readme/banners/assets--brand--logo-kit--colourways--readme.svg" alt="Logo colourways. One logo in four colour sets, and when to use each" width="100%">

![status: proposed](https://img.shields.io/badge/status-proposed-B45309?style=for-the-badge)
![colourways: 4](https://img.shields.io/badge/colourways-4-B05EF8?style=for-the-badge)
![made: 7 Dec 2026](https://img.shields.io/badge/made-7%20Dec%202026-0F1D36?style=for-the-badge)

<sub>[Project README](../../../../README.md) › [assets](../../../README.md) › [brand](../../README.md) › [logo-kit](../README.md) › Logo colourways</sub>

[**Logo kit**](../README.md) · [**Brand tokens**](../../brand-tokens.md) · [**Default logo**](purple-original/README.md)

</div>

<details>
<summary><b>📑 Table of contents</b></summary>

- [Colourways](#-colourways)
- [Themeable logo for the website](#-themeable-logo-for-the-website)
- [Accessibility](#-accessibility)

</details>

---

<!-- /header -->

> One design in four colour sets, so the logo can match any page, event or campaign. Only the colours change, never the shape.
>
> Made 2026-12-07 · Status: **Proposed**

## 🎨 Colourways

| Colourway | Primary | Accent | Dark tile | Use |
|---|---|---|---|---|
| [purple-original](purple-original/README.md) | `#9050E8` | `#B05EF8` | `#0F1D36` | Default, matches the official logo |
| [aws-orange](aws-orange/README.md) | `#FF9900` | `#FFB84D` | `#161E2D` | AWS-themed events (colour only, not the AWS logo) |
| [mono-white](mono-white/README.md) | `#FFFFFF` | same | `#0F1D36` | On photos and dark banners |
| [mono-black](mono-black/README.md) | `#000000` | same | none | Single-colour print, stamps |

Each version comes as an SVG and a 1024 px PNG:

| Version | Use on | Available in |
|---|---|---|
| `-on-dark` | Anywhere; it brings its own dark tile | All except mono-black |
| `-transparent-for-dark` | Dark pages and photos | All except mono-black |
| `-for-light` | Light pages | All except mono-white |

## 🌐 Themeable logo for the website

[`logo-themeable.svg`](logo-themeable.svg) takes its colours from three CSS variables, so one file can match any theme. These are the website's own values:

```css
:root { --logo-primary: #F27A1A; --logo-accent: #FFB066; --logo-line: #17130F; }
:root:where([data-theme="dark"]) { --logo-primary: #8B4DE4; --logo-accent: #BC66FC; --logo-line: #F8F8FA; }
```

Put the SVG code in the page (not in an `<img>`) for the variables to apply. Without them the logo falls back to purple with white lines. The site does this in `components/AnimatedLogo.tsx`.

## 🔍 Accessibility

"User Groups" and "India AI/ML" are drawn in the primary colour. This is how each primary reads on a white page. WCAG AA asks for 4.5:1 for normal text and 3:1 for large text.

| Colourway | Primary on white | Good for |
|---|---|---|
| purple-original | 4.67 | Any size |
| aws-orange | **2.14** | Decoration only |
| mono-black | 21.00 | Any size |

On light pages, use a colourway that reads at any size when the small "India AI/ML" line matters. Check the contrast before any colourway goes into a design.

<!-- footer: written by scripts/docs.mjs -->
---

<div align="center">

<img src="../../readme/footer.svg" alt="" width="100%">

**Made with 💜 by the AWS User Group India AI/ML community**

<sub><a href="#top">↑ back to top</a> · <a href="../../../../README.md">Project README</a></sub>

</div>
