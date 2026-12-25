<!-- doc {"title":"Event cover images","tagline":"Covers for the event cards on the Events page","section":"Images","badges":[["shape","16:9"],["source","Meetup banners"],["updated","13 Dec 2026"]],"links":[["Site photos","../README.md"],["Image credits","../CREDITS.md"],["Data code","../../../lib/README.md"]]} -->
<!-- header: written by scripts/docs.mjs -->
<a id="top"></a>

<div align="center">

<img src="../../../assets/brand/readme/banners/public--images--events--readme.svg" alt="Event cover images. Covers for the event cards on the Events page" width="100%">

![shape: 16:9](https://img.shields.io/badge/shape-16%3A9-9050E8?style=for-the-badge)
![source: Meetup banners](https://img.shields.io/badge/source-Meetup%20banners-B05EF8?style=for-the-badge)
![updated: 13 Dec 2026](https://img.shields.io/badge/updated-13%20Dec%202026-0F1D36?style=for-the-badge)

<sub>[Project README](../../../README.md) › [public](../../README.md) › [images](../README.md) › Event cover images</sub>

[**Site photos**](../README.md) · [**Image credits**](../CREDITS.md) · [**Data code**](../../../lib/README.md)

</div>

<details>
<summary><b>📑 Table of contents</b></summary>

- [How a card picks its cover](#-how-a-card-picks-its-cover)
- [Add a cover](#-add-a-cover)
- [Files](#-files)

</details>

---

<!-- /header -->

> Covers for past event cards on `/events`. Each file is a copy of that event's own Meetup banner, saved 10 Dec 2026 and named after its Meetup event ID.

## 🧭 How a card picks its cover

`coverFor` in [`lib/event-images.ts`](../../../lib/event-images.ts) uses the first one it finds:

1. The event's ID in `IMAGE_OVERRIDES`, in the same file. All the covers below are listed there.
2. The `image` field on a past event in `lib/past-events.ts`.
3. The preview image from the event's public Meetup page, read at most once an hour.
4. A branded cover with the logo and the date.

Upcoming events normally use step 3, so they need no file here.

## ➕ Add a cover

1. Save a 16:9 JPG or WebP here, ideally 1280×720. The current files are 600 px wide.
2. Name it after the Meetup event ID, the number at the end of the event link.
3. Add the ID and `/images/events/<file>` to `IMAGE_OVERRIDES`.
4. If it isn't the event's own Meetup banner, add a row to [`CREDITS.md`](../CREDITS.md).

## 📁 Files

| File | Event | Date |
|---|---|---|
| `316513904.jpg` | Combining S3 Vectors and S3 Annotations to Build an Intelligent Audit System | 1 Dec 2026 |
| `316381111.jpg` | Interoperable Voice AI for Healthcare: From Speech to Clinical Intelligence | 29 Nov 2026 |
| `316381250.jpg` | AI in Motion: Streaming Intelligence with Agentic AI on AWS | 15 Nov 2026 |
| `316894184.jpg` | AWS Community Carnival | 25 Oct 2026 |
| `316429773.jpg` | What Is My Agent Actually Doing? (cancelled) | 24 Oct 2026 |
| `316267631.jpg` | The Bedrock Console, End to End: Discover, Build, Assess, Configure | 2 Oct 2026 |
| `316277663.jpg` | Generative AI: From Fundamentals to AWS | 19 Sep 2026 |
| `315915415.jpg` | Simplifying Cloud Migration: AWS Transform and KIRO Enables Seamless VMware Exit | 5 Sep 2026 |
| `315430161.jpg` | Independence Day Special: Securing AI Agents on AWS | 15 Aug 2026 |
| `315544323.jpg` | AI for Security Beginners: Detect, Analyze & Respond with Amazon Bedrock | 21 Jul 2026 |

<!-- footer: written by scripts/docs.mjs -->
---

<div align="center">

<img src="../../../assets/brand/readme/footer.svg" alt="" width="100%">

**Made with 💜 by the AWS User Group India AI/ML community**

<sub><a href="#top">↑ back to top</a> · <a href="../../../README.md">Project README</a></sub>

</div>
