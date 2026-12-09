# app/events/ · Events page

> `/events`: every upcoming session, live from Meetup, and every past one.

[← Back to app/](../README.md)

| File | Purpose |
|---|---|
| [`page.tsx`](page.tsx) | "Community Events" title and one line, then the **Next up** card ([`NextUpCard.tsx`](../../components/NextUpCard.tsx): beside the title on one row (stacked on tablet and phone); a paper panel in the style of the group's posters, with a handwritten "Next up!" note, the title with an orange brush underline, date | time row, description, taped countdown cards and RSVP). With no upcoming event it shows the latest held event with a "Latest" pill and "View on Meetup". Then the events browser, then "Event highlights" photo tiles (stock photos, see `public/images/CREDITS.md`). Rebuilt at most once every 24 hours (`revalidate = 86400`) |

**Components:** [`EventsBrowser.tsx`](../../components/EventsBrowser.tsx) (pill tabs Upcoming / Past / All, search, a 3-column card grid, and a sticky "Filter Events" panel with Format only: All / In-person / Online. Each card: banner with a date badge, Upcoming or Cancelled tag, format line, title clamped to 2 lines, date, IST time range, place, attendees for past events, and a "View Details" button to Meetup), [`EventCover.tsx`](../../components/EventCover.tsx) and [`Countdown.tsx`](../../components/Countdown.tsx).

**Data:**
- **Upcoming:** live from Meetup. `fetchMeetupEvents()` in [`lib/meetup.ts`](../../lib/meetup.ts) reads the group's public iCal feed (`meetup.com/awsaimlindia/events/ical/`), cached 24 hours, so new events appear within a day with no cron job or database. If Meetup can't be reached, the last good list stays up, or the page shows "See all events on Meetup".
- **Past** (grid by year, newest first): the iCal feed has no past events, so they are listed by hand in [`lib/past-events.ts`](../../lib/past-events.ts) (from the group's Past list on Meetup, checked 10 Dec 2026, with each event's own link). Recordings and slides can be added there.
- **Moving to Past:** an upcoming event that has ended moves to Past automatically, on the server and again in the browser ([`lib/events.ts`](../../lib/events.ts)). Add it to `past-events.ts` afterwards so it stays once it leaves the feed.
- **Topics** for the filter chips come from each title and description by keyword (`topicsFor` in `lib/events.ts`).
- **Covers (16:9):** a manual image (`IMAGE_OVERRIDES` in [`lib/event-images.ts`](../../lib/event-images.ts), or `image` on a past event, files in `public/images/events/`) wins; otherwise the event's preview image (og:image) from its own Meetup page, read once a day with a short timeout (approved by Devanshu, 9 Dec 2026); otherwise a branded charcoal cover with the logo and date. Past events use local copies of their Meetup banners in `public/images/events/` (listed in `IMAGE_OVERRIDES`).
