<!-- doc {"title":"Site photos","tagline":"Every photo on the website, where it appears and how to add one","section":"Images","badges":[["pages","Home, Events, Contact"],["credits","complete","16A34A"],["updated","13 Dec 2026"]],"links":[["Image credits","CREDITS.md"],["Event covers","events/README.md"],["Public files","../README.md"]]} -->
<!-- header: written by scripts/docs.mjs -->
<a id="top"></a>

<div align="center">

<img src="../../assets/brand/readme/banners/public--images--readme.svg" alt="Site photos. Every photo on the website, where it appears and how to add one" width="100%">

![pages: Home, Events, Contact](https://img.shields.io/badge/pages-Home%2C%20Events%2C%20Contact-9050E8?style=for-the-badge)
![credits: complete](https://img.shields.io/badge/credits-complete-16A34A?style=for-the-badge)
![updated: 13 Dec 2026](https://img.shields.io/badge/updated-13%20Dec%202026-0F1D36?style=for-the-badge)

<sub>[Project README](../../README.md) › [public](../README.md) › Site photos</sub>

[**Image credits**](CREDITS.md) · [**Event covers**](events/README.md) · [**Public files**](../README.md)

</div>

---

<!-- /header -->

> The photos on the website, where each one is used and what it weighs. Photographers, links and licences are in [`CREDITS.md`](CREDITS.md).

## 📁 Photos

| File | Used in | Size | Source |
|---|---|---|---|
| `hero-community-aws.jpg` | Home, hero | 932×644 · 170 KB | Supplied by the team |
| `event-speaker.jpg` | Home, "What's next" panel | 2400×1597 · 443 KB | Unsplash |
| `v3/tech-talks-photo.webp`, `v3/hands-on-photo.webp`, `v3/meetups-photo.webp` | Events, "What to expect" (stock, never captioned as ours) | 1200×800 · 105 KB, 1600×1067 · 91 KB, 1600×1067 · 78 KB | Unsplash photos ([credits](CREDITS.md)) |
| `contact-skyline.webp` | Contact background, light theme | 3340×1884 · 616 KB | Supplied by the team |
| `contact-skyline-night.webp` | Contact background, dark theme | 3340×1884 · 559 KB | Recolour of the day version |
| `leader-devanshu.webp` | About, Community Leader card, both themes | 1200×900 · 91 KB | Supplied by the person shown |
| `organiser-harsh.webp` | About, Lead Organiser card, both themes | 1200×900 · 109 KB | Supplied by Devanshu |
| `leader-shyamal.webp` | About, Event Organiser card, both themes | 1200×900 · 63 KB | Supplied by Devanshu |
| `skyline-mask.svg` | Landmarks behind the testimonials, coloured by the theme ([`Voices.tsx`](../../components/Voices.tsx)) | 1454×200 · 50 KB | Made by [`silhouette.mjs`](../../scripts/skyline/silhouette.mjs) |
| `share.png` | Preview when a link to the site is shared ([`lib/seo.ts`](../../lib/seo.ts)) | 1200×630 · 108 KB | The group's logo kit |
| `leader-hitesh.webp` | About, Event Organiser card, both themes | 1200×900 · 44 KB | Supplied by Devanshu |
| `member-nidhi.webp` | About, Organiser card, both themes | 1200×900 · 68 KB | Supplied by Devanshu |
| `member-maitry.webp` | About, Organiser card, both themes | 1200×900 · 113 KB | Supplied by Devanshu |
| [`events/`](events/README.md) | Events, past event cards | 600 px wide | The group's Meetup event banners |

> [!IMPORTANT]
> The hero photo and the Unsplash photos do **not** show our own events. Never write text that says they do.

## ➕ Adding a photo

1. **Quality:** at least 2000 px wide. The hero is an exception until the full-size original is supplied, and the three Events tiles are smaller too.
2. **Size:** compress to under 800 KB (JPEG quality 80 to 85). Next.js makes the smaller versions.
3. **People:** gender-balanced where possible. No readable name badges, and no third-party brand logos or product marks.
4. **AWS logo:** see [`assets/brand/aws-official/`](../../assets/brand/aws-official/README.md) before using any photo that shows it.
5. **Name:** lowercase and descriptive, such as `workshop-bengaluru-2027.jpg`.
6. **Credit:** add a row to `CREDITS.md` and to the table above in the same commit.
7. **Alt text:** describe what's in the photo where it's used. Use `alt=""` only if it's purely decorative.
8. **Themes:** check the photo in both the light and the dark theme.

<!-- footer: written by scripts/docs.mjs -->
---

<div align="center">

<img src="../../assets/brand/readme/footer.svg" alt="" width="100%">

**Made with 💜 by the AWS User Group India AI/ML community**

<sub><a href="#top">↑ back to top</a> · <a href="../../README.md">Project README</a></sub>

</div>
