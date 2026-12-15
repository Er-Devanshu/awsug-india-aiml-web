<!-- doc {"title":"Components","tagline":"The building blocks of every page, and which ones run in the browser","section":"Components","badges":[["files","29"],["react","19.3.1"],["updated","13 Dec 2026"]],"links":[["Pages","../app/README.md"],["Styles","../app/styles/README.md"],["Site data","../lib/README.md"],["Scripts","../scripts/README.md"]]} -->
<!-- header: written by scripts/docs.mjs -->
<a id="top"></a>

<div align="center">

<img src="../assets/brand/readme/banners/components--readme.svg" alt="Components. The building blocks of every page, and which ones run in the browser" width="100%">

![files: 29](https://img.shields.io/badge/files-29-9050E8?style=for-the-badge)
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
| [`PageIntro.tsx`](PageIntro.tsx) | server | Top block for simple pages: title, text, optional "Full page coming soon" label, and Join and Back to home buttons. Used by Challenges and the "page not found" page |

<p align="right"><a href="#top">↑ back to top</a></p>

## 🏠 Home page

| File | Type | What it does |
|---|---|---|
| [`Hero.tsx`](Hero.tsx) | server | Headline and two buttons on the left, photo with a painted edge on the right, and a paper note with the looping logo. Renders `StatsBar` underneath |
| [`StatsBar.tsx`](StatsBar.tsx) | server | KPI strip with four tiles: Builders, Community rating, Sessions and Seats claimed. Details below |
| [`HomeSections.tsx`](HomeSections.tsx) | server | `UpcomingEvents` (the next event large, then up to two more), `Testimonials` (sample quotes), and `SectionHead`, the shared section heading |
| [`FocusAreas.tsx`](FocusAreas.tsx) | server | "What we build with": the six focus areas as an AI system on a circuit board. Hover, focus or tap lights a chip's traces |
| [`BoardTraces.tsx`](BoardTraces.tsx) | client | The moving circuit pattern behind that board, with nodes that blink like status lights. Runs only while on screen |
| [`Voices.tsx`](Voices.tsx) | client | The testimonials: one card in front, one tilted on each side. The next comes forward every 6 seconds (`--turn` in `home.css`). It waits under the mouse, with keyboard focus, or off screen, and stops after a tap or swipe on a touch screen or with the pause button before the dots. The front card has a two-colour edge with two lights running round it, and Indian landmarks (`skyline-mask.svg`) behind the quote. Orange in front and violet at the sides in dark, the other way round in light |

<details>
<summary><b>KPI strip: where each number comes from</b></summary>

| Tile | Figure | Chart |
|---|---|---|
| **Builders** | Members, from the Meetup group page | Dotted world map with arcs from India. Decorative |
| **Community rating** | Average rating, from the Meetup group page | Five stars filled to the rating |
| **Sessions** | Held plus coming up, from the same data as `/events` | One bar split into held and coming up |
| **Seats claimed** | RSVPs of held events. RSVPs of upcoming events are added only when every event page could be read | One bar per session, oldest first |

The numbers refresh once a day and fall back to the hand-kept values in [`lib/`](../lib/README.md). Wide tiles show `3,100+`, narrow ones `3.1K+`. Loops pause while the strip is off screen.

</details>

<p align="right"><a href="#top">↑ back to top</a></p>

## 📅 Events page

| File | Type | What it does |
|---|---|---|
| [`NextUpCard.tsx`](NextUpCard.tsx) | server | Poster-style paper card for the next event, or the latest held one. Shows the speaker when the description has a "Speaker:" line |
| [`Countdown.tsx`](Countdown.tsx) | client | Days, hours, minutes and seconds to the event, then "Happening now" |
| [`EventsBrowser.tsx`](EventsBrowser.tsx) | client | Upcoming, Past and All tabs, search, Format filter and the card grid |
| [`AddToCalendar.tsx`](AddToCalendar.tsx) | client | Button on upcoming events. Downloads the event as an .ics file, made in the browser by [`lib/calendar.ts`](../lib/calendar.ts) |
| [`EventCover.tsx`](EventCover.tsx) | shared | The 16:9 banner, or a branded cover with the logo mark and date |

<p align="right"><a href="#top">↑ back to top</a></p>

## 🌏 About and Contact

| File | Type | What it does |
|---|---|---|
| [`AboutSkyline.tsx`](AboutSkyline.tsx) | server | The landmark line art in the About header |
| [`IndiaMap.tsx`](IndiaMap.tsx) | server | India's outline with 12 glowing city dots |
| [`contact/`](contact/README.md) | mixed | The Contact page's FAQ text and "Copy email" button |

<p align="right"><a href="#top">↑ back to top</a></p>

## 🧰 Motion, logo and icons

| File | Type | What it does |
|---|---|---|
| [`Reveal.tsx`](Reveal.tsx) | client | Fades and lifts its children in once. `pauseOffscreen` also marks them while out of view, so loops can pause |
| [`CountUp.tsx`](CountUp.tsx) | client | Counts up once, then shows the formatted text. The server and reduced motion show the text straight away |
| [`DaysUntil.tsx`](DaysUntil.tsx) | client | "today", "tomorrow" or "in N days", worked out in the browser so it is never out of date |
| [`UntilEnded.tsx`](UntilEnded.tsx) | client | Hides its children once the event has ended, checked every minute, so a "Next up" card never shows a session that is over |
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

- Real member quotes to replace the sample testimonials, with permission.
- The "Log in" button, once login exists.

<!-- footer: written by scripts/docs.mjs -->
---

<div align="center">

<img src="../assets/brand/readme/footer.svg" alt="" width="100%">

**Made with 💜 by the AWS User Group India AI/ML community**

<sub><a href="#top">↑ back to top</a> · <a href="../README.md">Project README</a></sub>

</div>
