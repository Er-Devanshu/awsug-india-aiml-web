<!-- doc {"title":"Challenges page","tagline":"A placeholder until the first hands-on challenges are announced","section":"Pages","badges":[["route","/challenges"],["status","hidden","B05EF8"]],"links":[["All pages","../README.md"],["Components","../../components/README.md"]]} -->
<!-- header: written by scripts/docs.mjs -->
<a id="top"></a>

<div align="center">

<img src="../../assets/brand/readme/banners/app--challenges--readme.svg" alt="Challenges page. A placeholder until the first hands-on challenges are announced" width="100%">

![route: /challenges](https://img.shields.io/badge/route-%2Fchallenges-9050E8?style=for-the-badge)
![status: hidden](https://img.shields.io/badge/status-hidden-B05EF8?style=for-the-badge)

<sub>[Project README](../../README.md) › [app](../README.md) › Challenges page</sub>

[**All pages**](../README.md) · [**Components**](../../components/README.md)

</div>

---

<!-- /header -->

> `/challenges` will hold hands-on AI/ML challenges on AWS, with levels and badges. It is hidden for now: it is not in the menu, and the address leads to Home. To show it, remove the redirect in [`next.config.ts`](../../next.config.ts) and add the page to `nav` in [`lib/site.ts`](../../lib/site.ts).

## 🗺 What's there now

[`page.tsx`](page.tsx) uses [`PageIntro`](../../components/PageIntro.tsx) to show a title, one short paragraph, a "Full page coming soon" label, and buttons to join on Meetup or go back home.

[`sitemap.ts`](../sitemap.ts) leaves the page out too, until it has real content.

## 🔜 What's next

- The Challenges page itself: a challenge list with levels and badges.
- Gamification, such as progress bars. A short burst when someone reaches a level must be one-off, under 700 ms, and off under reduced motion.

When it is ready, remove `soon` from `PageIntro` and add the page to the sitemap.

<!-- footer: written by scripts/docs.mjs -->
---

<div align="center">

<img src="../../assets/brand/readme/footer.svg" alt="" width="100%">

**Made with 💜 by the AWS User Group India AI/ML community**

<sub><a href="#top">↑ back to top</a> · <a href="../../README.md">Project README</a></sub>

</div>
