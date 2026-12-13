<!-- doc {"title":"Public files","tagline":"Photos the website serves, and how the code uses them","section":"Images","badges":[["holds","photos"],["credits","complete","16A34A"],["updated","13 Dec 2026"]],"links":[["Photos","images/README.md"],["Image credits","images/CREDITS.md"],["Event covers","images/events/README.md"]]} -->
<!-- header: written by scripts/docs.mjs -->
<a id="top"></a>

<div align="center">

<img src="../assets/brand/readme/banners/public--readme.svg" alt="Public files. Photos the website serves, and how the code uses them" width="100%">

![holds: photos](https://img.shields.io/badge/holds-photos-9050E8?style=for-the-badge)
![credits: complete](https://img.shields.io/badge/credits-complete-16A34A?style=for-the-badge)
![updated: 13 Dec 2026](https://img.shields.io/badge/updated-13%20Dec%202026-0F1D36?style=for-the-badge)

<sub>[Project README](../README.md) › Public files</sub>

[**Photos**](images/README.md) · [**Image credits**](images/CREDITS.md) · [**Event covers**](images/events/README.md)

</div>

<details>
<summary><b>📑 Table of contents</b></summary>

- [What's inside](#-whats-inside)
- [How the code uses them](#-how-the-code-uses-them)
- [Done](#-done)
- [What's next](#-whats-next)

</details>

---

<!-- /header -->

> Files the website can serve directly. Today that is only the photography in [`images/`](images/README.md).

## 📁 What's inside

| Path | What's in it |
|---|---|
| [`images/`](images/README.md) | Photos for the Home, Events and Contact pages |
| [`images/events/`](images/events/README.md) | Cover images for past events |
| [`images/CREDITS.md`](images/CREDITS.md) | Source and licence of every photo, traced drawing and map |

<p align="right"><a href="#top">↑ back to top</a></p>

## 🧱 How the code uses them

| Images | How they load |
|---|---|
| Home and Events photos | **Imported** in the code (`import heroPhoto from "@/public/images/…"`). Next.js resizes them and picks a modern format |
| Contact skylines | Imported too, but served as they are (`unoptimized`) |
| Event covers | Linked by path (`/images/events/<file>`) from `lib/event-images.ts`. Next.js resizes them |

> [!NOTE]
> The site icons are not here. Next.js reads them from `app/icon.svg` and `app/apple-icon.png`.

<p align="right"><a href="#top">↑ back to top</a></p>

## ✅ Done

- Photos for the three pages that use them, a day and a night skyline, and covers for past events.

<p align="right"><a href="#top">↑ back to top</a></p>

## 🔜 What's next

- A social preview (Open Graph) image. A first version is in the [logo kit](../assets/brand/logo-kit/README.md).

<!-- footer: written by scripts/docs.mjs -->
---

<div align="center">

<img src="../assets/brand/readme/footer.svg" alt="" width="100%">

**Made with 💜 by the AWS User Group India AI/ML community**

<sub><a href="#top">↑ back to top</a> · <a href="../README.md">Project README</a></sub>

</div>
