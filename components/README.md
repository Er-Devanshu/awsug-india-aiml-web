<!-- doc {"title":"Components","tagline":"The building blocks of every page, and which ones run in the browser","section":"Components","badges":[["files","27"],["react","19.3.1"],["updated","13 Dec 2026"]],"links":[["Pages","../app/README.md"],["Styles","../app/styles/README.md"],["Site data","../lib/README.md"],["Scripts","../scripts/README.md"]]} -->
<!-- header: written by scripts/docs.mjs -->
<a id="top"></a>

<div align="center">

<img src="../assets/brand/readme/banners/components--readme.svg" alt="Components. The building blocks of every page, and which ones run in the browser" width="100%">

![files: 27](https://img.shields.io/badge/files-27-9050E8?style=for-the-badge)
![react: 19.3.1](https://img.shields.io/badge/react-19.3.1-B05EF8?style=for-the-badge)
![updated: 13 Dec 2026](https://img.shields.io/badge/updated-13%20Dec%202026-0F1D36?style=for-the-badge)

<sub>[Project README](../README.md) › Components</sub>

[**Pages**](../app/README.md) · [**Styles**](../app/styles/README.md) · [**Site data**](../lib/README.md) · [**Scripts**](../scripts/README.md)

</div>

<details>
<summary><b>📑 Table of contents</b></summary>

- [Site shell](#-site-shell)
- [Home page](#-home-page)
- [Events page](#-events-page)
- [About and Contact](#-about-and-contact)
- [Motion, logo and icons](#-motion-logo-and-icons)
- [Generated data](#-generated-data)
- [Rules](#-rules)
- [Done](#-done)
- [What's next](#-whats-next)

</details>

---

<!-- /header -->

> The React components behind every page. Most are plain server components. Only the ones that react to the visitor run in the browser.

In the tables below:

- **client** starts with `"use client"` and runs in the browser.
- **shared** has no browser code of its own, but is also used inside a client component.
- **server** is rendered on the server only.
- **data** is a generated or plain data file.

## 🧱 Site shell

| File | Type | What it does |
|---|---|---|
| [`SiteHeader.tsx`](SiteHeader.tsx) | client | Fixed header: logo, page links from `site.nav`, light switch, and a menu button on phones. Gets shorter and blurred on scroll. A "Log in" button appears only when `site.login.href` is set |
| [`ThemeLamp.tsx`](ThemeLamp.tsx) | client | The light switch: the logo's bulb on a cord. Lit is light, out is dark. Click, pull, or press Enter or Space. The new theme opens from the bulb, or closes back into it. The choice is saved and shared with other open tabs |
| [`SiteFooter.tsx`](SiteFooter.tsx) | client | Logo, copyright and network line, Code of Conduct link, round social icons. The icons are left out on `/contact` |
| [`SocialButtons.tsx`](SocialButtons.tsx) | shared | Meetup, Instagram and LinkedIn as buttons, or round icons with `iconOnly`. `email` adds an Email button, marked "soon" until `site.contactEmail` is set |
| [`PageIntro.tsx`](PageIntro.tsx) | server | Top block for simple pages: title, text, optional "Full page coming soon" label, and Join and Back to home buttons. Not used by any page right now (29 Dec 2026); kept as the starting point app/README.md suggests |

<p align="right"><a href="#top">↑ back to top</a></p>

## 🏠 Home page

| File | Type | What it does |
|---|---|---|
| [`Hero.tsx`](Hero.tsx) | server | Headline and two buttons on the left, photo with a painted edge on the right, and a paper note with the looping logo. Renders `StatsBar` underneath |
| [`StatsBar.tsx`](StatsBar.tsx) | server | KPI strip with four tiles: Builders, Community rating, Sessions and Seats claimed. Details below |
| [`HomeSections.tsx`](HomeSections.tsx) | server | `UpcomingEvents` (the next event large, then up to two more), `Testimonials` (sample quotes, hidden while `site.showTestimonials` is false), and `SectionHead`, the shared section heading |
| [`FocusAreas.tsx`](FocusAreas.tsx) | server | "What we build with": heading, intro and the services map below |
| [`services-map/ServicesMap.tsx`](services-map/ServicesMap.tsx) | client | The clickable map of AWS services, in one card with its details. The four build steps (the focus areas in `lib/site.ts`) numbered 1–4 on a line with arrowheads; Responsible AI as a band over every step and Cloud & MLOps as a band under every step. The chosen area grows, its services branch out from it, its paths light up and the other steps step back; a light runs once along the path to the next area. The panel shows a one-line description, the services with a short note each and a "Leads to" button, at a fixed height. Click, tap, hover, Tab, or arrow keys / Home / End choose an area; a polite live region reads out the new one. A one-time guided run steps through the areas when the map first comes into view: it has a Pause button, waits off screen, stops at the first click, tap or key press, and never runs with reduced motion. Phones (under 40rem) get a vertical list of the steps between the two bands, with the details under it. Still with reduced motion; every entry listed without JavaScript |
| [`services-map/nodes.ts`](services-map/nodes.ts) | shared | Where each area sits on the map (a 400 × 276 grid), the paths between them, where the chosen area's services branch out, and a glyph per AWS service |
| [`services-map/HexBadge.tsx`](services-map/HexBadge.tsx), [`services-map/ServiceGlyphs.tsx`](services-map/ServiceGlyphs.tsx) | shared | The hexagon emblems and the small service glyphs (original drawings, not AWS logos). Decorative |
| [`likes/MemberLikes.tsx`](likes/MemberLikes.tsx) | server | "What our events feel like" on Home: heading, one line, and the story. Chapters and the nine moments come from [`lib/story.ts`](../lib/story.ts), all nine with equal weight and no counts |
| [`likes/StoryLoader.tsx`](likes/StoryLoader.tsx) | client | Loads the story only when it is near the screen; until then a same-sized frame with the chapter and quality names holds its place. Passes on the AWS logo path when its file exists |
| [`likes/EventStory.tsx`](likes/EventStory.tsx) | client | The story as an endless loop, no play or pause: guests arrive, check in, listen, ask, mingle, eat, pose for the photo and leave with a thank-you gift, then the next evening begins. Visitors can jump to a chapter or do the one thing each chapter offers (open the door, scan a badge, change the slide, raise a hand, say hello, pour a chai, take the photo, hand over a gift); the loop carries on. Each walker's steps match the distance covered. Holds still off screen, in hidden tabs and after Escape; a still picture with reduced motion; one chapter per screen with swipe on phones |
| [`likes/StoryArt.tsx`](likes/StoryArt.tsx) | shared | The drawing: the room, its effects, and ten people (Indian skin tones light to deep; shirts, kurtas, kurtis, a turban, a hijab, a wheelchair user) with where each stands or sits in every chapter. The stage screen is an opening slide with our logo and the AWS logo, which move to the top corners during the talk. No real people |
| [`auth/`](auth/) | mixed | Sign-in screens: `LoginView` and `LoginButtons` (Google, LinkedIn, GitHub), `WelcomeForm` (first visit), `SecondStep` (authenticator code for admin and leader areas) |
| [`dashboard/member/`](dashboard/member/) | mixed | Member home: `MemberDashboard` (Next up, numbers line, blocks shown only when they have data) and `HistoryChart` (client: step line of the running total) |
| [`member-shell/`](member-shell/) | mixed | Signed-in area frame: sidebar (desktop), bottom bar and More sheet (phone), announcements dot. Items come from open sections ([`lib/sections.ts`](../lib/sections.ts)) |
| [`member-pages/`](member-pages/) | mixed | Announcements, Learnings (filters, Start / Mark as done) and Ranking pages |
| [`profile/`](profile/) | client | Profile page: live card, hexagon steps, sections with their own Save, photo upload / login photo / remove, authenticator, leave |
| [`leaders/`](leaders/) | mixed | Parts used by /leaders: `Overview`, `MembersTable` with `MemberActions` (change role, remove account), `ActivityLog`. Helpers in [`lib/leaders.ts`](../lib/leaders.ts) |
| [`admin/`](admin/) | mixed | Announcements and learnings forms with preview. No page or section switches: only the Super admin switches pages, in /super |
| [`team/`](team/) | mixed | /admin and /leaders: `TeamFrame` (title and tabs), `AdminArea`, `LeadersArea`, `TeamOverview` (to-do, joins per month, team, latest changes), `AccessTable` (who can do what), `TeamGate` (authenticator set-up and 12-hourly code), `SuperPagesLink` (the one "Switch pages in Super admin" line a Super admin sees). Data in [`lib/team.ts`](../lib/team.ts) |
| [`Voices.tsx`](Voices.tsx) | client | Not shown while `site.showTestimonials` is false. The testimonials: one card in front, one tilted on each side. The next comes forward every 6 seconds (`--turn` in `home.css`). It waits under the mouse, with keyboard focus, or off screen, and stops after a tap or swipe on a touch screen or with the pause button before the dots. The front card has a two-colour edge with two lights running round it, and Indian landmarks (`skyline-mask.svg`) behind the quote. Orange in front and violet at the sides in dark, the other way round in light |

<details>
<summary><b>KPI strip: where each number comes from</b></summary>

| Tile | Figure | Chart |
|---|---|---|
| **Builders** | Members, from the Meetup group page | Dotted world map with arcs from India. Decorative |
| **Community rating** | Average rating, from the Meetup group page | Five stars filled to the rating |
| **Sessions** | Held plus coming up, from the same data as `/events` | A ring split into held and coming up, with both counts next to it |
| **Seats claimed** | RSVPs of held events. RSVPs of upcoming events are added only when every event page could be read | Six fixed bars, a decoration only (not tied to sessions) |

The numbers refresh every hour (events every 5 minutes) and fall back to the hand-kept values in [`lib/`](../lib/README.md). Wide tiles show `3,100+`, narrow ones `3.1K+`. Loops pause while the strip is off screen.

</details>

<p align="right"><a href="#top">↑ back to top</a></p>

## 📅 Events page

The `/events` page is built from [`events-v2/`](events-v2/README.md): the redesigned page (hero with a changing stack of past banners, the next session as a ticket with a live countdown, game-style tabs and filters, "What to expect"), scoped to its own root class so no other page changes.

<p align="right"><a href="#top">↑ back to top</a></p>

## 🌏 About and Contact

| File | Type | What it does |
|---|---|---|
| [`AboutSkyline.tsx`](AboutSkyline.tsx) | server | The landmark line art in the About header |
| [`IndiaMap.tsx`](IndiaMap.tsx) | server | India's outline with 12 glowing city dots |
| [`about/GoalArt.tsx`](about/GoalArt.tsx) | server | The five small line illustrations beside the About goals, each looping its own small story (decorative, theme colours and `avg-*` keyframes in `about.css`, static under reduced motion) |
| [`about/GoalMotion.tsx`](about/GoalMotion.tsx) | client | Pauses the goal drawings' loops while the list is off screen or the tab is hidden |
| [`contact/`](contact/README.md) | mixed | The Contact page's FAQ text and its jump chips |

<p align="right"><a href="#top">↑ back to top</a></p>

## 🧰 Motion, logo and icons

| File | Type | What it does |
|---|---|---|
| [`Reveal.tsx`](Reveal.tsx) | client | Fades and lifts its children in once. `pauseOffscreen` also marks them while out of view, so loops can pause |
| [`CountUp.tsx`](CountUp.tsx) | client | Counts up once, then shows the formatted text. The server and reduced motion show the text straight away |
| [`DaysUntil.tsx`](DaysUntil.tsx) | client | "today", "tomorrow" or "in N days", worked out in the browser so it is never out of date |
| [`UntilEnded.tsx`](UntilEnded.tsx) | client | Hides its children once the event has ended, checked every minute, so the Home "Next up" card never shows a session that is over |
| [`AnimatedLogo.tsx`](AnimatedLogo.tsx) | shared | The logo's hexagon mark as SVG. It always draws in once. Add `logo-loop`, `logo-bold` or `logo-on-dark` to change it |
| [`Icon.tsx`](Icon.tsx) | shared | Line icons, 24×24. `anim` adds a small loop to some of them |
| [`BrandIcon.tsx`](BrandIcon.tsx) | shared | Meetup, Instagram and LinkedIn logos from [Simple Icons](https://simpleicons.org) (CC0) |
| [`NewTab.tsx`](NewTab.tsx) | shared | Hidden words "(opens in a new tab)" for screen readers. Put it inside every link with `target="_blank"` |

<details>
<summary><b>Icon names</b></summary>

| Group | Names |
|---|---|
| Actions | `arrow`, `check`, `close`, `filter`, `menu`, `plus`, `reset`, `search` |
| Events | `calendar`, `clock`, `game`, `laptop`, `mic`, `pin`, `ticket` |
| People and community | `crown`, `handshake`, `heart`, `mail`, `star`, `users` |
| Topics | `book`, `bot`, `brain`, `chart`, `cloud`, `code`, `flag`, `globe`, `layers`, `shield`, `spark`, `target` |

Icons with an `anim` loop: `book`, `flag`, `layers`, `mic`, `star`, `target`, `users`.

</details>

<p align="right"><a href="#top">↑ back to top</a></p>

## 📦 Generated data

Don't edit these by hand.

| File | What it holds | Made by |
|---|---|---|
| [`skyline-data.ts`](skyline-data.ts) | Landmark shapes for `AboutSkyline` | [`scripts/skyline/build.mjs`](../scripts/skyline/README.md) |
| [`india-outline.ts`](india-outline.ts) | India's outer boundary and islands | [`scripts/india-outline.mjs`](../scripts/india-outline.mjs) |
| [`world-dots.ts`](world-dots.ts) | The dotted world map in the Builders tile | [`scripts/world-dots.mjs`](../scripts/world-dots.mjs) |
| [`logo-art.ts`](logo-art.ts) | The logo's SVG, with `lg-*` classes for the animations | Generated from [`logo-themeable.svg`](../assets/brand/logo-kit/colourways/logo-themeable.svg). The script is not in the repository |

<p align="right"><a href="#top">↑ back to top</a></p>

## 🎯 Rules

- **Data comes from [`lib/`](../lib/README.md).** Never type numbers, links or people's names into a component.
- **No invented facts.** The KPIs and events are real. The testimonials are samples and keep their "Sample Member" names until real quotes arrive, with permission.
- **No small labels above section titles.** The big title carries each section (Product Owner, 9 Dec 2026).
- **Calm motion.** Fades, slides and count-ups, with no spinning or bouncing. The header lamp swings on its cord and the team photos on About pop out of their frames, both on purpose. Everything respects `prefers-reduced-motion`.
- **Accessibility.** Decorative SVGs get `aria-hidden`, meaningful photos get real alt text, and buttons that open something use `aria-expanded`.
- **Icons.** Line icons go in `Icon.tsx`, company logos in `BrandIcon.tsx`.

<p align="right"><a href="#top">↑ back to top</a></p>

## ✅ Done

Everything above is in use. Every component works in both themes.

<p align="right"><a href="#top">↑ back to top</a></p>

## 🔜 What's next

- Real member quotes, with permission, before `site.showTestimonials` is turned back on.
- The "Log in" button, once login exists.

<!-- footer: written by scripts/docs.mjs -->
---

<div align="center">

<img src="../assets/brand/readme/footer.svg" alt="" width="100%">

**Made with 💜 by the AWS User Group India AI/ML community**

<sub><a href="#top">↑ back to top</a> · <a href="../README.md">Project README</a></sub>

</div>
