<!-- doc {"title":"Challenges page","tagline":"One build at a time on AWS: the open brief, how it goes, and past results","section":"Pages","badges":[["route","/challenges"],["status","hidden","B05EF8"]],"links":[["All pages","../README.md"],["Components","../../components/README.md"]]} -->
<!-- header: written by scripts/docs.mjs -->
<a id="top"></a>

<div align="center">

<img src="../../assets/brand/readme/banners/app--challenges--readme.svg" alt="Challenges page. One build at a time on AWS: the open brief, how it goes, and past results" width="100%">

![route: /challenges](https://img.shields.io/badge/route-%2Fchallenges-9050E8?style=for-the-badge)
![status: hidden](https://img.shields.io/badge/status-hidden-B05EF8?style=for-the-badge)

<sub>[Project README](../../README.md) › [app](../README.md) › Challenges page</sub>

[**All pages**](../README.md) · [**Components**](../../components/README.md)

</div>

---

<!-- /header -->

> `/challenges` shows one challenge at a time: the open brief is the page. It answers 404 until the Super admin switches it on in `/super` ([`lib/public-pages.ts`](../../lib/public-pages.ts)). The earlier placeholder is kept in `AWS Website - removed 2026-12-13/public-pages-2026-12-28/app/challenges/`.

## 🗺 What's there

- [`page.tsx`](page.tsx) renders [`ChallengesView`](../../components/challenges/ChallengesView.tsx) with `REAL` from [`lib/challenges.ts`](../../lib/challenges.ts). It is empty today, so the page says "The first challenge will be announced here." with one Meetup link.
- The open challenge: what to build, why it helps, the AWS service, the level, a live countdown to the close ([`Countdown.tsx`](../../components/challenges/Countdown.tsx)) and what to send (a link; no form).
- "How a challenge goes": brief, build, send, results as one drawing ([`FlowDrawing.tsx`](../../components/challenges/FlowDrawing.tsx)), still under reduced motion.
- Past challenges with results by username.
- The same view with sample content is at `/preview/challenges` (local only, [`app/preview/challenges/page.tsx`](../preview/challenges/page.tsx)).

Styles: [`app/styles/challenges.css`](../styles/challenges.css), all under `.chl`. Helpers are tested in `lib/challenges.test.ts`.

## 🔜 What's next

Fill `REAL` from the database (the types in `lib/challenges.ts` are shaped for it).

<!-- footer: written by scripts/docs.mjs -->
---

<div align="center">

<img src="../../assets/brand/readme/footer.svg" alt="" width="100%">

**Made with 💜 by the AWS User Group India AI/ML community**

<sub><a href="#top">↑ back to top</a> · <a href="../../README.md">Project README</a></sub>

</div>
