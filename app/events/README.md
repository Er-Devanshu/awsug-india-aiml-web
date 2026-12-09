# app/events/ · Events page

> `/events`: online sessions and in-person meetups. Shows the same Upcoming Events panel as the home page.

[← Back to app/](../README.md)

| File | Purpose |
|---|---|
| [`page.tsx`](page.tsx) | `PageIntro` ("What's on") followed by `<UpcomingEvents showAllLink={false} />` (the "View all events" link is hidden because you're already here) |

**Data:** `getUpcomingEvents()` in [`lib/site.ts`](../../lib/site.ts). It returns **sample** events, labelled "Sample" on the page, until the Meetup iCal sync is built.

**Next:** upcoming and past lists, IST times, online/venue badges, cancelled state and an event detail page per session.
