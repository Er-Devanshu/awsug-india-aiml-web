<!-- doc {"title":"Events page","tagline":"How /events shows live Meetup events, past sessions and covers","section":"Pages","badges":[["route","/events"],["refresh","every 24 h"],["status","live locally","16A34A"]],"links":[["Site data","../../lib/README.md"],["Components","../../components/README.md"],["Event images","../../public/images/events/README.md"]]} -->
<!-- header: written by scripts/docs.mjs -->
<a id="top"></a>

<div align="center">

<img src="../../assets/brand/readme/banners/app--events--readme.svg" alt="Events page. How /events shows live Meetup events, past sessions and covers" width="100%">

![route: /events](https://img.shields.io/badge/route-%2Fevents-9050E8?style=for-the-badge)
![refresh: every 24 h](https://img.shields.io/badge/refresh-every%2024%20h-B05EF8?style=for-the-badge)
![status: live locally](https://img.shields.io/badge/status-live%20locally-16A34A?style=for-the-badge)

<sub>[Project README](../../README.md) › [app](../README.md) › Events page</sub>

[**Site data**](../../lib/README.md) · [**Components**](../../components/README.md) · [**Event images**](../../public/images/events/README.md)

</div>

<details>
<summary><b>📑 Table of contents</b></summary>

- [What's on the page](#-whats-on-the-page)
- [Where events come from](#-where-events-come-from)
- [Covers](#-covers)
- [Done](#-done)
- [What's next](#-whats-next)

</details>

---

<!-- /header -->

> `/events` lists every upcoming session, live from Meetup, and every past one. Nobody has to update it by hand.

## 🗺 What's on the page

| Part | Component | What it does |
|---|---|---|
| **Title and Next up card** | [`NextUpCard`](../../components/NextUpCard.tsx), [`Countdown`](../../components/Countdown.tsx) | The next event as a poster-style paper card: handwritten note, date, time, summary, live countdown and RSVP link. Stacks under the title below 1024px |
| **Events browser** | [`EventsBrowser`](../../components/EventsBrowser.tsx), [`EventCover`](../../components/EventCover.tsx) | Upcoming, Past and All tabs, search, a card grid and a Format filter (All, In-person, Online) |
| **What to expect** | [`page.tsx`](page.tsx) | Three photo tiles. Stock photos, not from our events. See [`CREDITS.md`](../../public/images/CREDITS.md) |

- With nothing scheduled, the top card shows the latest held event with a "Latest" note and a "View on Meetup" link.
- If the event description has a line like `Speaker: Name`, the card shows the speaker.
- The card grid has 3 columns, then 2 below 1280px, then 1 below 640px.
- Each event card shows a cover with a date badge, format, title, date, IST time, place and a "View on Meetup" link. Past events also show the number of RSVPs. Cancelled events are marked.
- Upcoming events, in the top card and the grid, also have an "Add to calendar" button ([`AddToCalendar`](../../components/AddToCalendar.tsx)). It downloads an .ics file that Google, Apple and Outlook calendars can read.

<p align="right"><a href="#top">↑ back to top</a></p>

## 🔄 Where events come from

| List | Source | If Meetup can't be read |
|---|---|---|
| **Upcoming** | The group's public iCal feed, through `fetchMeetupEvents()` in [`lib/meetup.ts`](../../lib/meetup.ts) | The last good list stays. With none, the page links to Meetup |
| **Past** | The public Past events page, through `getPastEvents()` in [`lib/meetup-page.ts`](../../lib/meetup-page.ts) | The hand-kept list in [`lib/past-events.ts`](../../lib/past-events.ts) |

Both are read at most once every 24 hours.

**Moving to Past is automatic.** `splitEvents()` in [`lib/events.ts`](../../lib/events.ts) checks the end time on the server and again in the visitor's browser, so an event that has just ended moves without a rebuild.

<p align="right"><a href="#top">↑ back to top</a></p>

## 🎨 Covers

Covers are 16:9. The first one found is used:

1. A local image listed in `IMAGE_OVERRIDES` in [`lib/event-images.ts`](../../lib/event-images.ts). The past events use saved copies of their Meetup banners.
2. The `image` field on an event in `past-events.ts`.
3. The preview image from the event's own Meetup page, read once a day (approved by the Product Owner, 9 Dec 2026).
4. A branded cover with the logo mark and the date.

> [!NOTE]
> Topic labels and the `recording` and `slides` fields exist in the data but are not shown on the page yet.

<p align="right"><a href="#top">↑ back to top</a></p>

## ✅ Done

Live upcoming and past events, search, format filter, countdown, covers and fallbacks.

<p align="right"><a href="#top">↑ back to top</a></p>

## 🔜 What's next

Event detail pages.

<!-- footer: written by scripts/docs.mjs -->
---

<div align="center">

<img src="../../assets/brand/readme/footer.svg" alt="" width="100%">

**Made with 💜 by the AWS User Group India AI/ML community**

<sub><a href="#top">↑ back to top</a> · <a href="../../README.md">Project README</a></sub>

</div>
