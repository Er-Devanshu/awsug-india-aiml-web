<!-- doc {"title":"Scripts","tagline":"Small tools that write the docs frame, site icons, maps and skyline","section":"Tooling","badges":[["scripts","5"],["run with","Node 22+"]],"links":[["Skyline","skyline/README.md"],["Components","../components/README.md"],["Contributing","../CONTRIBUTING.md"]]} -->
<!-- header: written by scripts/docs.mjs -->
<a id="top"></a>

<div align="center">

<img src="../assets/brand/readme/banners/scripts--readme.svg" alt="Scripts. Small tools that write the docs frame, site icons, maps and skyline" width="100%">

![scripts: 5](https://img.shields.io/badge/scripts-5-9050E8?style=for-the-badge)
![run with: Node 22+](https://img.shields.io/badge/run%20with-Node%2022%2B-B05EF8?style=for-the-badge)

<sub>[Project README](../README.md) › Scripts</sub>

[**Skyline**](skyline/README.md) · [**Components**](../components/README.md) · [**Contributing**](../CONTRIBUTING.md)

</div>

<details>
<summary><b>📑 Table of contents</b></summary>

- [All scripts](#-all-scripts)
- [Docs](#-docs)
- [Site icons](#-site-icons)
- [Maps](#-maps)
- [Done](#-done)
- [What's next](#-whats-next)

</details>

---

<!-- /header -->

> Tools you run by hand when their source changes. The website does not need them to run or build, because their output is saved in the repository.

## 🧰 All scripts

Run them from the project folder.

| Script | Command | Writes | Needs |
|---|---|---|---|
| [`docs.mjs`](docs.mjs) | `npm run docs` | The frame of each Markdown file and its banner | Nothing |
| [`screen-logo.mjs`](screen-logo.mjs) | `node scripts/screen-logo.mjs` | [`public/images/brand/logo-mark-*-screen.svg`](../public/images/brand/) (bold emblem for the Home stage screen) | [`assets/brand/logo-kit/logo-mark-for-light.svg`](../assets/brand/logo-kit/logo-mark-for-light.svg) |
| [`brand-icons.mjs`](brand-icons.mjs) | `node scripts/brand-icons.mjs` | [`app/icon.svg`](../app/icon.svg), [`app/apple-icon.png`](../app/apple-icon.png) | `sharp` |
| [`india-outline.mjs`](india-outline.mjs) | `node scripts/india-outline.mjs <file>` | [`components/india-outline.ts`](../components/india-outline.ts) | `ne_10m_admin_0_countries_ind.geojson` |
| [`world-dots.mjs`](world-dots.mjs) | `node scripts/world-dots.mjs <file>` | [`components/world-dots.ts`](../components/world-dots.ts) | `ne_110m_land.geojson` |
| [`skyline/build.mjs`](skyline/build.mjs) | `node scripts/skyline/build.mjs` | [`components/skyline-data.ts`](../components/skyline-data.ts) | The traces in [`skyline/`](skyline/README.md) |
| [`skyline/silhouette.mjs`](skyline/silhouette.mjs) | `node scripts/skyline/silhouette.mjs` | [`public/images/skyline-mask.svg`](../public/images/skyline-mask.svg) | `components/skyline-data.ts`, so run it after `build.mjs` |

> [!IMPORTANT]
> Each script replaces its output file. Don't edit those files by hand.

<p align="right"><a href="#top">↑ back to top</a></p>

## 📝 Docs

`docs.mjs` gives every Markdown file the same look. A file joins in when its first line is a `<!-- doc {…} -->` comment. You write that line and the text. The script adds the banner, badges, links, table of contents and footer.

| Setting | Meaning |
|---|---|
| `title`, `tagline`, `section` | The three lines on the banner |
| `badges` | `[["label","value"]]`, with an optional hex colour as a third item |
| `links` | `[["Label","relative/path.md"]]`, shown under the title |
| `plain` | `true` leaves out the "back to top" links between sections |

| Command | What it does |
|---|---|
| `npm run docs` | Rewrites the frames and banners, then checks links |
| `npm run docs:check` | Changes nothing. Fails on a broken link, a missing heading or image, an outdated frame, or a public file that links into a private folder |

Banners of public files go to [`assets/brand/readme/banners/`](../assets/brand/readme/banners/README.md). The artwork is copied from `contributing.svg` there, so keep that file.

<p align="right"><a href="#top">↑ back to top</a></p>

## 🎨 Site icons

`brand-icons.mjs` takes the logo from [`components/logo-art.ts`](../components/logo-art.ts), makes it orange with thicker lines, and leaves out the glow and dots so it stays clear at small sizes. Run it after the logo changes.

> [!NOTE]
> `sharp` is not listed in `package.json`. It is installed along with Next.js. If the script can't find it, run `npm install` and check that optional packages were not skipped.

<p align="right"><a href="#top">↑ back to top</a></p>

## 🌏 Maps

Both map scripts read a GeoJSON file from [Natural Earth](https://www.naturalearthdata.com/) (public domain). The files are not in the repository, so download them first and pass the path.

| Script | What it makes |
|---|---|
| `india-outline.mjs` | India's outer boundary and islands from the India point-of-view file, with no state lines. It uses the same projection as [`IndiaMap.tsx`](../components/IndiaMap.tsx), so change both together |
| `world-dots.mjs` | One dot for every 4° of land, with India kept separate so it can be brighter. Used by the Builders tile on the home page |

<p align="right"><a href="#top">↑ back to top</a></p>

## ✅ Done

Docs template and link check, site icons, both maps and the About skyline.

<p align="right"><a href="#top">↑ back to top</a></p>

## 🔜 What's next

CI with typecheck, tests and build.

<!-- footer: written by scripts/docs.mjs -->
---

<div align="center">

<img src="../assets/brand/readme/footer.svg" alt="" width="100%">

**Made with 💜 by the AWS User Group India AI/ML community**

<sub><a href="#top">↑ back to top</a> · <a href="../README.md">Project README</a></sub>

</div>
