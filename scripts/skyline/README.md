<!-- doc {"title":"Skyline builder","tagline":"How the About page's landmark line art is made","section":"Tooling","badges":[["landmarks","12"],["traces","10"],["needs","Node only"]],"links":[["All scripts","../README.md"],["About page","../../app/about/README.md"],["Photo credits","../../public/images/CREDITS.md"]]} -->
<!-- header: written by scripts/docs.mjs -->
<a id="top"></a>

<div align="center">

<img src="../../assets/brand/readme/banners/scripts--skyline--readme.svg" alt="Skyline builder. How the About page's landmark line art is made" width="100%">

![landmarks: 12](https://img.shields.io/badge/landmarks-12-9050E8?style=for-the-badge)
![traces: 10](https://img.shields.io/badge/traces-10-B05EF8?style=for-the-badge)
![needs: Node only](https://img.shields.io/badge/needs-Node%20only-0F1D36?style=for-the-badge)

<sub>[Project README](../../README.md) › [scripts](../README.md) › Skyline builder</sub>

[**All scripts**](../README.md) · [**About page**](../../app/about/README.md) · [**Photo credits**](../../public/images/CREDITS.md)

</div>

<details>
<summary><b>📑 Table of contents</b></summary>

- [Run it](#-run-it)
- [How it was made](#-how-it-was-made)
- [What's traced and what's drawn](#-whats-traced-and-whats-drawn)
- [Changing the skyline](#-changing-the-skyline)

</details>

---

<!-- /header -->

> Turns saved landmark traces and hand-drawn details into the skyline in the About page header.

## 🚀 Run it

```bash
node scripts/skyline/build.mjs
```

It replaces [`components/skyline-data.ts`](../../components/skyline-data.ts), which [`AboutSkyline.tsx`](../../components/AboutSkyline.tsx) draws. It needs no extra packages and no photos. With nothing changed, it writes exactly the same file again.

<p align="right"><a href="#top">↑ back to top</a></p>

## 🧱 How it was made

1. **Photos.** Free Unsplash photos of the landmarks, listed in [`CREDITS.md`](../../public/images/CREDITS.md). They are not in the repository.
2. **Traces.** Each outline was traced in Node with `sharp` and simplified. The points are saved in `traces/`. The tracing code was not kept.
3. **Clean-up.** [`build.mjs`](build.mjs) mirrors symmetrical buildings, removes stray poles and trees, and adds arches, domes and other details by hand.
4. **Layout.** Everything is scaled and placed in one row, with a small gap so nothing overlaps.

<p align="right"><a href="#top">↑ back to top</a></p>

## 📁 What's traced and what's drawn

Each file in `traces/` holds the traced picture's width and height (`W`, `H`) and its points (`pts`), with y going down.

| Landmark | Source |
|---|---|
| Howrah Bridge | `howrah.json` |
| Lotus Temple | `lotus.json` |
| Red Fort | `redfort.json` |
| Taj Mahal | `taj.json` |
| Charminar | `charminar.json` |
| Golden Temple | `golden.json` |
| Mysore Palace | `mysore.json` |
| Amber Fort | `amber.json` |
| Palms | `palm.json` |
| India Gate | Tidied points typed straight into `build.mjs` |
| Qutub Minar | Measured widths typed into `build.mjs` |
| Bandra-Worli Sea Link, gopuram, tree | Drawn in `build.mjs` |

<p align="right"><a href="#top">↑ back to top</a></p>

## 🧰 Changing the skyline

| To change | Edit in `build.mjs` |
|---|---|
| The order or size of landmarks | The `add(…)`, `addPalm(…)` and `addTree(…)` lines near the end. The number is the scale |
| The space between them | `GAP` |
| One landmark's shape | Its own block, such as `const taj` |

> [!NOTE]
> The sun, the water, the pool and the hill are placed from the positions in the row. If you move Howrah Bridge, the Taj Mahal, the Golden Temple or Amber Fort, check them on the page.

Colours and movement are not set here. They are in `AboutSkyline.tsx`, [`about.css`](../../app/styles/about.css) and the `--art-*` values in [`base.css`](../../app/styles/base.css), for both themes.

<!-- footer: written by scripts/docs.mjs -->
---

<div align="center">

<img src="../../assets/brand/readme/footer.svg" alt="" width="100%">

**Made with 💜 by the AWS User Group India AI/ML community**

<sub><a href="#top">↑ back to top</a> · <a href="../../README.md">Project README</a></sub>

</div>
