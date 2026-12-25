<!-- doc {"title":"Events page","tagline":"How /events shows live Meetup events, past sessions and covers","section":"Pages","badges":[["route","/events"],["refresh","every 10 min"],["status","live locally","16A34A"]],"links":[["Site data","../../lib/README.md"],["Components","../../components/README.md"],["Event images","../../public/images/events/README.md"]]} -->
<!-- header: written by scripts/docs.mjs -->
<a id="top"></a>

<div align="center">

<img src="../../assets/brand/readme/banners/app--events--readme.svg" alt="Events page. How /events shows live Meetup events, past sessions and covers" width="100%">

![route: /events](https://img.shields.io/badge/route-%2Fevents-9050E8?style=for-the-badge)
![refresh: every 10 min](https://img.shields.io/badge/refresh-every%2010%20min-B05EF8?style=for-the-badge)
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

The page comes from the redesigned site and lives in [`components/events-v2/`](../../components/events-v2/README.md), styled by [`app/styles/events-v2.css`](../styles/events-v2.css). The site's own header and footer stay around it; everything it adds is scoped to the page root `.evx2`.

| Part | Component | What it does |
|---|---|---|
| **Hero** | [`page.tsx`](page.tsx), [`HeroDeck`](../../components/events-v2/HeroDeck.tsx), [`DeckRotate`](../../components/events-v2/DeckRotate.tsx) | "Events" with a painted swash and a short line, beside a stack of past session banners that changes card in turn (still under reduced motion) |
| **Next session** | [`NextFeature`](../../components/events-v2/NextFeature.tsx), [`NextUpCard`](../../components/events-v2/NextUpCard.tsx), [`Countdown`](../../components/events-v2/Countdown.tsx) | The next session as a ticket: banner, "Next up!" note, date, place, speaker, summary, live days / hrs / min / sec tiles, RSVP and "Add to calendar". With nothing scheduled, [`NoUpcoming`](../../components/events-v2/NoUpcoming.tsx) |
| **All sessions** | [`EventsBrowser`](../../components/events-v2/EventsBrowser.tsx), [`EventRow`](../../components/events-v2/EventRow.tsx) | Upcoming / Past / All tabs with counts, search, a Format control (All, In person, Online), Clear, then banner cards with a year marker |
| **What to expect** | [`page.tsx`](page.tsx), [`FormatEmblem`](../../components/events-v2/FormatEmblem.tsx), [`InView`](../../components/events-v2/InView.tsx) | Tech talks, hands-on sessions and meetups, each on its own stock photo (`public/images/v3/`) with a solid text plate and a hexagon emblem. Tech talks lead (the full-height left panel on desktop, the top panel on tablets, the lead photo on phones); the other two support (compact thumbnail rows on phones). A visible line says the photos are stock, not from our sessions. They rise in once on entering view and the photo leans in slightly on hover; static under reduced motion |

- On phones the ticket comes straight after the title, without its banner, so the date, countdown and RSVP fit the first screen. The banner stack follows it.
- Upcoming sessions show no "going" count. Held sessions show their RSVPs and a number ("Session 1" is the oldest). Cancelled ones are greyed and struck through.
- If the event description has a line like `Speaker: Name`, the ticket shows the speaker.
- The countdown ticks every second (once a minute, without seconds, under reduced motion); screen readers hear one sentence that changes at most once a minute. When the session starts it says "Happening now", and the page moves on to the next session.
- "Add to calendar" downloads an .ics file that Google, Apple and Outlook calendars can read ([`lib/calendar.ts`](../../lib/calendar.ts)).
- The fonts (Bricolage Grotesque, JetBrains Mono, Caveat) are loaded only on this page ([`fonts.ts`](../../components/events-v2/fonts.ts)).

<p align="right"><a href="#top">↑ back to top</a></p>

## 🔄 Where events come from

| List | Source | If Meetup can't be read |
|---|---|---|
| **Upcoming** | The group's public iCal feed, through `fetchMeetupEvents()` in [`lib/meetup.ts`](../../lib/meetup.ts) | The last good list stays. With none, the page links to Meetup |
| **Past** | The public Past events page, through `getPastEvents()` in [`lib/meetup-page.ts`](../../lib/meetup-page.ts) | The hand-kept list in [`lib/past-events.ts`](../../lib/past-events.ts) |

The feed and the Past page are re-read every 10 minutes; each event's own page every hour ([`lib/refresh.ts`](../../lib/refresh.ts)). After a refresh is due, the next visitor still gets the cached page while the new one is built; the visitor after that sees it.

**Moving to Past is automatic.** `splitEvents()` in [`lib/events.ts`](../../lib/events.ts) checks the end time on the server and again in the visitor's browser (every minute), so an event that has just ended moves without a rebuild, keeping its RSVPs.

<p align="right"><a href="#top">↑ back to top</a></p>

## 🎨 Covers

Covers are 16:9. The first one found is used:

1. A local image listed in `IMAGE_OVERRIDES` in [`lib/event-images.ts`](../../lib/event-images.ts). The past events use saved copies of their Meetup banners.
2. The `image` field on an event in `past-events.ts`.
3. The preview image from the event's own Meetup page, read once an hour (approved by the Product Owner, 9 Dec 2026).
4. A branded cover with the logo mark and the date.

> [!NOTE]
> Topic labels and the `recording` and `slides` fields exist in the data but are not shown on the page yet.

<p align="right"><a href="#top">↑ back to top</a></p>

## ✅ Done

Live upcoming and past events, search, format filter, live countdown, covers and fallbacks. Redesigned page brought in from the v2 site (25 Dec 2026).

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
