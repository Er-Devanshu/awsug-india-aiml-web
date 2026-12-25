<!-- doc {"title":"Site data and helpers","tagline":"Every fact the site shows, and how it stays current from Meetup","section":"Data","badges":[["tests","48 passing","16A34A"],["refresh","every 10 min"],["database","none"]],"links":[["Test fixtures","fixtures/README.md"],["Components","../components/README.md"],["Events page","../app/events/README.md"]]} -->
<!-- header: written by scripts/docs.mjs -->
<a id="top"></a>

<div align="center">

<img src="../assets/brand/readme/banners/lib--readme.svg" alt="Site data and helpers. Every fact the site shows, and how it stays current from Meetup" width="100%">

![tests: 48 passing](https://img.shields.io/badge/tests-48%20passing-16A34A?style=for-the-badge)
![refresh: every 10 min](https://img.shields.io/badge/refresh-every%2010%20min-B05EF8?style=for-the-badge)
![database: none](https://img.shields.io/badge/database-none-0F1D36?style=for-the-badge)

<sub>[Project README](../README.md) › Site data and helpers</sub>

[**Test fixtures**](fixtures/README.md) · [**Components**](../components/README.md) · [**Events page**](../app/events/README.md)

</div>

<details>
<summary><b>📑 Table of contents</b></summary>

- [Files](#-files)
- [How Meetup data reaches the site](#-how-meetup-data-reaches-the-site)
- [KPI rounding rules](#-kpi-rounding-rules)
- [Common changes](#-common-changes)
- [Tests](#-tests)
- [Rules](#-rules)
- [Done](#-done)
- [What's next](#-whats-next)

</details>

---

<!-- /header -->

> One place for the facts the site shows: what we typed in ourselves, and what is read from Meetup every few minutes. There is no database.

## 📁 Files

| File | What it holds |
|---|---|
| [`site.ts`](site.ts) | `site`: name, links, site address, contact email, login button, header menu, social accounts and fallback numbers. Also `leaders`, `testimonials` (**samples**) `focus` (the services on the home page map) and `serviceNotes` (one short line per service on that map, optional) |
| [`meetup.ts`](meetup.ts) | Upcoming events from the public iCal feed. `parseIcs` reads the feed, `fetchMeetupEvents` fetches it |
| [`story.ts`](story.ts) | The eight chapters of Home's event story (arrive to goodbye), the one thing to do in each, and the nine things members can pick when they rate our events on Meetup, each in the chapter where it happens. Fixed, because Meetup shows the picks only to signed-in users; no counts are kept or shown. Tested in `story.test.ts` |
| [`meetup-page.ts`](meetup-page.ts) | Reads two public Meetup pages. `getCommunity` gives members and rating, `getPastEvents` gives past events and RSVPs |
| [`past-events.ts`](past-events.ts) | Hand-kept list of past events: the full archive (Meetup's Past page shows only the 10 newest), the fallback, and extras Meetup doesn't have. Add each event after it ends |
| [`events.ts`](events.ts) | One event shape for the whole site. `splitEvents` sorts into upcoming and past, `eventStats` adds up the KPI figures, `summarise` shortens descriptions, `topicsFor` finds topics |
| [`calendar.ts`](calendar.ts) | `icsFor` writes one event as a calendar file (.ics) for "Add to calendar". `icsFileName` names it |
| [`events-v2.ts`](events-v2.ts) | Helpers for the Events page only: `placeName` (venue and city, no street address), `when3` (`when` with three-letter months), `phaseOf` (soon, live or ended) |
| [`deck.ts`](deck.ts) | `deckCards`: the banners for the changing stack at the top of /events. Upcoming first (soonest first), then held (newest first); cancelled and bannerless sessions left out; Meetup's full-resolution file where known; trims the dark edge on one banner |
| [`event-images.ts`](event-images.ts) | `coverFor` picks an event's cover. `goingFor` reads the RSVPs so far for an upcoming event |
| [`format.ts`](format.ts) | `formatKpi`: rounds and shortens the KPI figures |
| [`when.ts`](when.ts) | Day, month, year and time of an event, always in IST |
| [`seo.ts`](seo.ts) | `pageMeta`: title, description, canonical address and link preview of a page. Structured data for the group, upcoming events and the FAQ |
| [`theme.ts`](theme.ts) | Theme names, the `theme` storage key, the browser bar colours, and the small script that sets the saved theme before first paint |

<p align="right"><a href="#top">↑ back to top</a></p>

## 🔄 How Meetup data reaches the site

```mermaid
flowchart LR
  A[["iCal feed"]] --> B["meetup.ts<br/>upcoming"]
  C[["Group page"]] --> D["meetup-page.ts<br/>members, rating"]
  E[["Past events page"]] --> F["meetup-page.ts<br/>past events"]
  G["past-events.ts"] --> F
  H[["Each event page"]] --> I["event-images.ts<br/>cover, RSVPs"]
  B --> J["Home and /events"]
  D --> J
  F --> J
  I --> J
```

The iCal feed and the Past events page are re-read every 10 minutes; the group page and each event's own page every hour. All timings, the 6 s timeout, the one-request-per-URL rule and the 15-minute pause after a 429 or 5xx live in [`refresh.ts`](refresh.ts). If a read fails, the site keeps the last good data, then the hand-kept values. The live read was approved by the Product Owner on 11 Dec 2026.

| If this fails | The site shows |
|---|---|
| iCal feed | The last good list this server has seen. With none, a link to the events on Meetup |
| Group page | `community` in `site.ts` |
| Past events page | `past-events.ts` |
| An event page | A branded cover. If any upcoming RSVP count is missing, the KPI strip counts held events only |

When past events are merged, Meetup wins for title, date, format, venue, RSVPs and status. The hand list adds `recording`, `slides` and `image`, and keeps events Meetup no longer lists.

> [!NOTE]
> `topicsFor`, `recording` and `slides` are ready in the data, but no page shows them yet.

<p align="right"><a href="#top">↑ back to top</a></p>

## 🎯 KPI rounding rules

| Kind | Rule | Examples |
|---|---|---|
| `members`, `rsvps` | Round **down** to the nearest 100 and add "+", or **up** when within 5 of the next hundred | 3,121 → `3,100+` or `3.1K+` · 3,195 → `3,200+` · 994 → `900+` · 999 → `1,000+` |
| `exact` | Shown as it is, with the decimals you ask for | 11 → `11` · 4.6 → `4.6` |

The long form shows on wide tiles and the short form on narrow ones.

<p align="right"><a href="#top">↑ back to top</a></p>

## 🧰 Common changes

| To change | Edit |
|---|---|
| Contact email | `contactEmail` in `site.ts` (set). Empty would turn the Email button back to "soon" |
| "Log in" button | `login.href` in `site.ts`. Empty means hidden |
| Header menu | `nav` in `site.ts` |
| Services on the home page map | The right `services` list in `focus`, in `site.ts` |
| An event's cover | Put the image in [`public/images/events/`](../public/images/events/README.md) and add it to `IMAGE_OVERRIDES` in `event-images.ts` |
| Fallback members and rating | `community` in `site.ts`. Refresh it now and then so it stays close |
| Fallback past events | `past-events.ts`, newest first. Also update the two counts in `events.test.ts`, which checks the list is complete |

The live site address comes from `NEXT_PUBLIC_SITE_URL`, not from a file here.

<p align="right"><a href="#top">↑ back to top</a></p>

## 🧪 Tests

Run `npm test`. It uses Node's built-in test runner, so there is nothing extra to install. The tests never go online: they read saved Meetup pages in [`fixtures/`](fixtures/README.md).

| File | Tests | Checks |
|---|:-:|---|
| [`meetup.test.ts`](meetup.test.ts) | 6 | Reading the feed, time zones, ended and cancelled events, broken input |
| [`events.test.ts`](events.test.ts) | 8 | Topics, summaries, moving to Past, the hand list, covers, KPI sums, RSVP counts |
| [`events-v2.test.ts`](events-v2.test.ts) | 3 | Place names, session phase, three-letter months |
| [`deck.test.ts`](deck.test.ts) | 3 | Banner stack order, cancelled and bannerless left out, full-resolution files, no duplicates |
| [`faq.test.ts`](faq.test.ts) | 4 | Contact FAQ: structured data equals the visible text, page order, groups, wording rules |
| [`one-image.test.ts`](one-image.test.ts) | 1 | "1 image 1 time": no photo (or a crop of it) is used in two places; event banners, logos and icons excepted |
| [`calendar.test.ts`](calendar.test.ts) | 7 | Calendar file: UTC times, missing end time, escaping, line folding, file name |
| [`meetup-page.test.ts`](meetup-page.test.ts) | 5 | Members and rating (in any key order), past events, title clean-up, merging |
| [`format.test.ts`](format.test.ts) | 2 | KPI rounding |

<p align="right"><a href="#top">↑ back to top</a></p>

## 🔐 Rules

- **Never invent numbers.** Every KPI is a real Meetup figure.
- **Samples stay labelled.** `testimonials` keep "Sample Member" names until members agree to real quotes.
- **Real people only** in `leaders`.
- **Social links** are the group's official accounts, confirmed on 8 Dec 2026. Change them only in `site.ts`.

<p align="right"><a href="#top">↑ back to top</a></p>

## ✅ Done

Live upcoming and past events, members, rating and RSVPs, each with a fallback and tests. Saved light or dark theme.

<p align="right"><a href="#top">↑ back to top</a></p>

## 🔜 What's next

- The group contact email.
- Real member quotes, with permission.
- Supabase, together with login and member features.

<!-- footer: written by scripts/docs.mjs -->
---

<div align="center">

<img src="../assets/brand/readme/footer.svg" alt="" width="100%">

**Made with 💜 by the AWS User Group India AI/ML community**

<sub><a href="#top">↑ back to top</a> · <a href="../README.md">Project README</a></sub>

</div>
