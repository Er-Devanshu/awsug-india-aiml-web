<!-- banner -->
<!-- title: Logo colourways -->
<a id="logo-colourways"></a>

<p align="center"><img src="../../readme/banners/assets--brand--logo-kit--colourways--readme.svg" alt="Logo colourways" width="100%"></p>

> One design, nine colour themes, so the logo can match any page, event or campaign. Only the colours change, never the shape.
>
> Made 2026-12-07 · Status: **Proposed**

<p align="center"><img src="colourways-preview.png" alt="All nine colourways side by side" width="760"></p>

## Colourways

| Colourway | Primary | Accent | Dark background | Use |
|---|---|---|---|---|
| purple-original | `#9050E8` | `#B05EF8` | `#0F1D36` | Default, matches the official logo |
| ocean-blue | `#2F80ED` | `#56CCF2` | `#0B1B33` | Learning / tech content |
| teal | `#0D9488` | `#2DD4BF` | `#0B2A2A` | Workshops, hands-on labs |
| aws-orange | `#FF9900` | `#FFB84D` | `#161E2D` | AWS-themed events (colour only, not the AWS logo) |
| magenta | `#C026D3` | `#E879F9` | `#1E0B2A` | Community highlights, celebrations |
| green | `#16A34A` | `#4ADE80` | `#0B2416` | Sustainability / "challenge" themes |
| mono-white | white | white | any dark | On photos and dark banners |
| mono-navy | `#0F1D36` | | | Print, light pages, documents |
| mono-black | black | | | Single-colour print, stamps |

Each folder holds three versions, as SVG and 1024 px PNG: `-on-dark` (with the navy tile), `-transparent-for-dark` and `-for-light`.

## Themeable logo for the website
`logo-themeable.svg` changes colour with CSS, so the site can match any theme without new files:
```css
.logo { --logo-primary: #9050E8; --logo-accent: #B05EF8; --logo-line: #FFFFFF; --logo-ink: #0F1D36; }
[data-theme="ocean"] .logo { --logo-primary: #2F80ED; --logo-accent: #56CCF2; }
```
Inline the SVG (not `<img>`) for the variables to apply.

## Accessibility
On white backgrounds, aws-orange, green and teal "User Groups" text is fine at logo size but "India AI/ML" is below WCAG AA contrast. Use these on light backgrounds only at large sizes, or use mono-navy. The UX team checks contrast before any colourway goes into a design.

<p align="center"><img src="../../readme/footer.svg" alt="" width="100%"></p>
