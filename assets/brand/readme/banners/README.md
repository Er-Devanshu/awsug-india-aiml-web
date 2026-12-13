<!-- doc {"title":"Document banners","tagline":"How every Markdown file gets its title banner from one piece of artwork","section":"Brand","badges":[["made by","npm run docs"],["artwork","contributing.svg"],["updated","13 Dec 2026"]],"links":[["README artwork","../README.md"],["Docs script","../../../../scripts/docs.mjs"],["Contributing","../../../../CONTRIBUTING.md"]]} -->
<!-- header: written by scripts/docs.mjs -->
<a id="top"></a>

<div align="center">

<img src="assets--brand--readme--banners--readme.svg" alt="Document banners. How every Markdown file gets its title banner from one piece of artwork" width="100%">

![made by: npm run docs](https://img.shields.io/badge/made%20by-npm%20run%20docs-9050E8?style=for-the-badge)
![artwork: contributing.svg](https://img.shields.io/badge/artwork-contributing.svg-B05EF8?style=for-the-badge)
![updated: 13 Dec 2026](https://img.shields.io/badge/updated-13%20Dec%202026-0F1D36?style=for-the-badge)

<sub>[Project README](../../../../README.md) › [assets](../../../README.md) › [brand](../../README.md) › [readme](../README.md) › Document banners</sub>

[**README artwork**](../README.md) · [**Docs script**](../../../../scripts/docs.mjs) · [**Contributing**](../../../../CONTRIBUTING.md)

</div>

<details>
<summary><b>📑 Table of contents</b></summary>

- [How it works](#-how-it-works)
- [Add or change a banner](#-add-or-change-a-banner)
- [Change the artwork](#-change-the-artwork)
- [File names](#-file-names)

</details>

---

<!-- /header -->

> One animated banner per Markdown file, showing the group logo, the section, the title and a one-line summary. A script writes them all, so don't edit or copy them by hand.

## 🧰 How it works

[`scripts/docs.mjs`](../../../../scripts/docs.mjs) reads the `doc` line at the top of each Markdown file. It takes the artwork from [`contributing.svg`](contributing.svg), swaps in that file's own text, and saves the result here. The badges, links, table of contents and footer around the text come from the same script.

| Command | What it does |
|---|---|
| `npm run docs` | Writes the banner and frame of every file that has a `doc` line |
| `npm run docs:check` | Changes nothing. Fails on a stale banner or frame, a broken link, a missing heading or a missing image |

> [!NOTE]
> [`readme-hero.svg`](readme-hero.svg) is the exception. It is drawn by hand for the [project README](../../../../README.md), which has no `doc` line.

<p align="right"><a href="#top">↑ back to top</a></p>

## ➕ Add or change a banner

1. Make this the first line of the Markdown file, on one line and as strict JSON:

   ```html
   <!-- doc {"title":"My page","tagline":"What this page covers","section":"Brand","badges":[["status","draft"]],"links":[["Project README","README.md"]]} -->
   ```

2. Run `npm run docs`. The banner appears here and the file gets its frame.
3. To change the text later, edit the `doc` line and run the command again.

Keep the title to 44 characters and the tagline to 85 so they fit. Longer titles get a smaller font.

<p align="right"><a href="#top">↑ back to top</a></p>

## 🎨 Change the artwork

Edit `contributing.svg`, then run `npm run docs` to update every banner. Leave its `<title>`, its `aria-label` and the group `<g class="rise">` in place, because the script writes the text there.

<p align="right"><a href="#top">↑ back to top</a></p>

## 🔖 File names

The name is the Markdown file's path in lowercase, with `--` instead of `/`. For example, `assets/brand/brand-tokens.md` becomes `assets--brand--brand-tokens.svg`.

If you delete or rename a Markdown file, delete its old banner too. The script doesn't do that.

<!-- footer: written by scripts/docs.mjs -->
---

<div align="center">

<img src="../footer.svg" alt="" width="100%">

**Made with 💜 by the AWS User Group India AI/ML community**

<sub><a href="#top">↑ back to top</a> · <a href="../../../../README.md">Project README</a></sub>

</div>
