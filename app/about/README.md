<!-- doc {"title":"About page","tagline":"What each section of /about shows and where its content lives","section":"Pages","badges":[["route","/about"],["status","live locally","16A34A"],["updated","13 Dec 2026"]],"links":[["All pages","../README.md"],["Components","../../components/README.md"],["Skyline script","../../scripts/skyline/README.md"]]} -->
<!-- header: written by scripts/docs.mjs -->
<a id="top"></a>

<div align="center">

<img src="../../assets/brand/readme/banners/app--about--readme.svg" alt="About page. What each section of /about shows and where its content lives" width="100%">

![route: /about](https://img.shields.io/badge/route-%2Fabout-9050E8?style=for-the-badge)
![status: live locally](https://img.shields.io/badge/status-live%20locally-16A34A?style=for-the-badge)
![updated: 13 Dec 2026](https://img.shields.io/badge/updated-13%20Dec%202026-0F1D36?style=for-the-badge)

<sub>[Project README](../../README.md) › [app](../README.md) › About page</sub>

[**All pages**](../README.md) · [**Components**](../../components/README.md) · [**Skyline script**](../../scripts/skyline/README.md)

</div>

<details>
<summary><b>📑 Table of contents</b></summary>

- [Sections, top to bottom](#-sections-top-to-bottom)
- [Where the content lives](#-where-the-content-lives)
- [Artwork](#-artwork)
- [Rules for this page](#-rules-for-this-page)
- [Done](#-done)
- [What's next](#-whats-next)

</details>

---

<!-- /header -->

> `/about` says who we are, what we aim for and who runs the group. The code is in [`page.tsx`](page.tsx) and the styles are in [`about.css`](../styles/about.css).

## 🗺 Sections, top to bottom

| # | Section | What it shows |
|:-:|---|---|
| 1 | **Header** | Group name and intro, with the landmark skyline ([`AboutSkyline`](../../components/AboutSkyline.tsx)) beside it |
| 2 | **Mission, Vision, Goals** | A cream panel: two large statements, then the five goals as one path: each goal has its own small line illustration ([`GoalArt`](../../components/about/GoalArt.tsx)), a numbered stop (01 to 05) on a dashed line, then its title and text. Five across on wide screens; under 1024px the path runs down the left. The goals rise in order and the line draws once when the list comes into view; hovering a goal lifts its art and fills its stop |
| 3 | **Why we're different** | A fair comparison with other AWS User Groups in general. The table becomes cards under 768px |
| 4 | **A growing community across India** | The map ([`IndiaMap`](../../components/IndiaMap.tsx)) with 12 glowing city dots, and four short points beside it |
| 5 | **The people who make this community** | Built to Devanshu's "Community Team Showcase" picture (29 Dec 2026), revised the same day. A two-line heading with "community" in a gradient and a hand-drawn underline, one sentence, and on the right a taped instant photo: a Pexels stock photo captioned "Better together" (not our members; swap it with `POLAROID` in components/about/team-f/Polaroid.tsx, or set it to null to hide it). Below, the two Community Leaders in one row (larger cards, a crown on each), then the five-person Organising Team in one row from about 1100px (3 + 2 on tablets, one card under the other on phones). Pop-out cards: each person rises above the card's top edge, lower body fading into the card, with a brush stroke and a soft shadow on the card's back; hover (or tap on touch) brings the person forward. Name, title pill and story are always visible underneath. Priyanka shows a painted "PK" until there is a photo. Then a "Want to be part of the team?" banner with "Join the team" to Contact (only when Contact is on). Calm motion with a pause button; still under reduced motion. Data: `leaders` in lib/site.ts; code in components/about/team-f/, styles in app/styles/team-f.css. |
| 6 | **Global AWS User Group community** | A short note and a link to the network on Meetup. The background matches the README banner: a fine grid, soft light, rising dots and a moving line at the bottom. Under reduced motion the dots are hidden and the line stays still |

The page has a dark background in both themes: charcoal in light, deep navy in dark. The panels switch from cream to navy.

<p align="right"><a href="#top">↑ back to top</a></p>

## 📦 Where the content lives

| Content | Place |
|---|---|
| Mission, vision and goals | `MISSION`, `VISION`, `GOALS` in `page.tsx`. Approved by the Product Owner on 9 Dec 2026 |
| Comparison table | `COMPARE` in `page.tsx` |
| Points beside the map | `PRESENCE` in `page.tsx` |
| Names, titles, what each person looks after, and photos | `leaders` in [`lib/site.ts`](../../lib/site.ts). Real people only |
| City dots | `CITIES` in [`IndiaMap.tsx`](../../components/IndiaMap.tsx) |

> [!IMPORTANT]
> A leader's photo is one file with no background. The colour behind it comes from the CSS and follows the theme. Without a photo the frame shows initials. The photo is larger than its frame, so the head stands out above it (the 3D effect). Use a 1200×900 WebP file with a transparent background, the head centred, and no company logo in the frame.

<p align="right"><a href="#top">↑ back to top</a></p>

## 🎨 Artwork

**Skyline.** One row of landmarks with nothing drawn over anything else: Bandra-Worli Sea Link, Howrah Bridge, Lotus Temple, Qutub Minar, Red Fort, Taj Mahal, Charminar, India Gate, Golden Temple, Mysore Palace, Amber Fort and a South Indian gopuram, with palms and a tree. The two bridges and the Golden Temple are reflected in water. The lines draw in from left to right, the fills fade in and the sun rises. Then it stays still. On phones it sits under the text. See [how it was made](../../scripts/skyline/README.md).

**Map.** India's outer boundary from Natural Earth's India point-of-view file, with no state lines (Product Owner, 9 Dec 2026).

<p align="right"><a href="#top">↑ back to top</a></p>

## 🧰 Rules for this page

- No AWS logo and no KPI numbers.
- No repeated "Join" buttons.
- No photo credits on the page. They are in [`CREDITS.md`](../../public/images/CREDITS.md).
- Reduced motion shows everything finished and still.

<p align="right"><a href="#top">↑ back to top</a></p>

## ✅ Done

All six sections, in both themes.

<p align="right"><a href="#top">↑ back to top</a></p>

## 🔜 What's next

A photo of Priyanka Khatri. The frame shows initials until then.

<!-- footer: written by scripts/docs.mjs -->
---

<div align="center">

<img src="../../assets/brand/readme/footer.svg" alt="" width="100%">

**Made with 💜 by the AWS User Group India AI/ML community**

<sub><a href="#top">↑ back to top</a> · <a href="../../README.md">Project README</a></sub>

</div>
