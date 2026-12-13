<!-- doc {"title":"Styles","tagline":"Eleven CSS files, two themes, and how to add a colour to both","section":"Styles","badges":[["files","11"],["themes","light and dark"],["tailwind","4.3.5"]],"links":[["Pages","../README.md"],["Components","../../components/README.md"],["Brand tokens","../../assets/brand/brand-tokens.md"]]} -->
<!-- header: written by scripts/docs.mjs -->
<a id="top"></a>

<div align="center">

<img src="../../assets/brand/readme/banners/app--styles--readme.svg" alt="Styles. Eleven CSS files, two themes, and how to add a colour to both" width="100%">

![files: 11](https://img.shields.io/badge/files-11-9050E8?style=for-the-badge)
![themes: light and dark](https://img.shields.io/badge/themes-light%20and%20dark-B05EF8?style=for-the-badge)
![tailwind: 4.3.5](https://img.shields.io/badge/tailwind-4.3.5-0F1D36?style=for-the-badge)

<sub>[Project README](../../README.md) › [app](../README.md) › Styles</sub>

[**Pages**](../README.md) · [**Components**](../../components/README.md) · [**Brand tokens**](../../assets/brand/brand-tokens.md)

</div>

<details>
<summary><b>📑 Table of contents</b></summary>

- [Files, in import order](#-files-in-import-order)
- [How the two themes work](#-how-the-two-themes-work)
- [Adding a colour](#-adding-a-colour)
- [Rules](#-rules)
- [Done](#-done)
- [What's next](#-whats-next)

</details>

---

<!-- /header -->

> All the site's CSS, one file per area. Both themes live side by side in each file.

## 📁 Files, in import order

[`globals.css`](../globals.css) imports Tailwind first, then these files. Keep the order: when two rules are equally specific, the later file wins.

| # | File | Covers | Main classes |
|:-:|---|---|---|
| 1 | [`base.css`](base.css) | Colour tokens for both themes, page basics, focus ring, skip link, base button, header links, page container | `.btn`, `.nav-link`, `.wrap`, `.skip` |
| 2 | [`hero.css`](hero.css) | Home hero, its two buttons, arrow links, the fade-in on scroll, the site-wide reduced-motion rule | `.hero-*`, `.btn-hero`, `.btn-outline-light`, `.link-arrow`, `.reveal` |
| 3 | [`logo.css`](logo.css) | Logo animation: draw in once, or a calm loop | `.logo-anim`, `.logo-loop`, `.lg-*` |
| 4 | [`home.css`](home.css) | KPI strip, section headings, home events, testimonials, small-size logo, simple inner pages | `.kpi-band`, `.kb-*`, `.sec-*`, `.ev-*`, `.dtile`, `.t-sec`, `.vo-*`, `.logo-bold`, `.logo-on-dark`, `.page-*`, `.btn-ghost` |
| 5 | [`about.css`](about.css) | About page, India map, the small looping icon animations | `.av-*`, `.im-*`, `.ic-*` |
| 6 | [`focus.css`](focus.css) | "What we build with" circuit board | `.fx-*` |
| 7 | [`events.css`](events.css) | Events page | `.evp-*` |
| 8 | [`contact.css`](contact.css) | Contact page, day and night skyline | `.cx-*` |
| 9 | [`conduct.css`](conduct.css) | Code of Conduct page | `.cc-*` |
| 10 | [`footer.css`](footer.css) | Social buttons and the footer | `.soc-*`, `.ft-*` |
| 11 | [`lamp.css`](lamp.css) | The light switch, the theme change, the hidden "Log in" button | `.lamp`, `.bulb-*`, `.login-btn` |

`.wrap` is the page container: up to 2080px wide, with side padding of `clamp(16px, 4.5vw, 96px)`.

Tailwind classes are used too, mostly in the header and hero. Tailwind keeps its classes in CSS layers and these files are not in a layer, so a rule here beats a Tailwind class on the same element.

<p align="right"><a href="#top">↑ back to top</a></p>

## 🎨 How the two themes work

The header lamp sets `data-theme="dark"` on `<html>`. With no attribute, the site is light. A rule whose colours change at night is followed directly by its dark twin:

```css
.btn-hero:hover { background: #A93A0B; }
:where([data-theme="dark"]) .btn-hero:hover { background: #6429C0; }
```

`:where()` adds no specificity, so the twin wins only because it comes second. Keep the pair together, light first.

Token names describe the light theme. At night they hold other colours:

| Token | Light | Dark |
|---|---|---|
| `--color-cream` (page) | `#FBF6EF` | `#0F1C35` |
| `--color-ink` (text) | `#17130F` | `#F5F5F7` |
| `--color-sand` (borders) | `#E6DCD0` | `#2C4070` |
| `--color-orange-600` (accent) | `#EA580C` | `#BC6BFC` |
| `--color-orange-700` (buttons) | `#C2410C` | `#7638D6` |

The full list is at the top of [`base.css`](base.css).

<p align="right"><a href="#top">↑ back to top</a></p>

## 🧰 Adding a colour

| You need | Do this |
|---|---|
| A colour that already has a token | Use `var(--color-…)`. It changes with the theme, so no twin is needed |
| A new colour used in many places | Add `--color-name` to `@theme` in `base.css`, and the same name with its dark value to `:root[data-theme="dark"]`. Tailwind then also gives you classes such as `bg-name` |
| A colour inside SVG markup in a component | Add an `--art-<light hex>` value to both `--art-*` lines in `base.css`, then use `var(--art-…)` |
| A one-off colour | Write it in the rule, and add the dark twin on the next line |

> [!TIP]
> Check both themes before you finish. Text needs a contrast of at least 4.5:1. White labels sit on `orange-700` because `orange-500` is too light for them.

If you change the page colour, also change `THEME_COLOR` in [`lib/theme.ts`](../../lib/theme.ts) and `themeColor` in [`layout.tsx`](../layout.tsx). They colour the browser's own bar.

<p align="right"><a href="#top">↑ back to top</a></p>

## 🧪 Rules

- Give a new area its own file and its own class prefix, then import it in `globals.css`.
- Every animation needs a still version under `prefers-reduced-motion`. `hero.css` shortens all animations, and looping ones are also switched off in their own file.
- The social network colours in `footer.css` stay the same in both themes.

<p align="right"><a href="#top">↑ back to top</a></p>

## ✅ Done

Light and dark for every page. Checked in Chrome on 6 pages, at 7 widths from 390 to 2560px, with no sideways scroll.

<p align="right"><a href="#top">↑ back to top</a></p>

## 🔜 What's next

A check in Safari, Firefox and on a real phone.

<!-- footer: written by scripts/docs.mjs -->
---

<div align="center">

<img src="../../assets/brand/readme/footer.svg" alt="" width="100%">

**Made with 💜 by the AWS User Group India AI/ML community**

<sub><a href="#top">↑ back to top</a> · <a href="../../README.md">Project README</a></sub>

</div>
