# lib/ · Site data and helpers

> One place for every fact the site shows, plus the number formatting for the KPI strip.

[← Back to the project README](../README.md)

## Files

| File | What it holds |
|---|---|
| [`site.ts`](site.ts) | `site`: name, Meetup URL and members-list URL, header nav, footer socials (Meetup, LinkedIn, Instagram), member initials, `community` (fallback members and rating; live values come from `meetup-page.ts`), `network`. `testimonials` (**sample** quotes), `focus` (the services on the "Our focus" board) |
| [`theme.ts`](theme.ts) | Theme names, storage key, browser bar colours, and the small inline script that sets the saved theme before first paint |
| [`meetup.ts`](meetup.ts) | Upcoming events from Meetup's public iCal feed: `parseIcs` (pure, tested in `meetup.test.ts` with `fixtures/meetup.ics`) and `fetchMeetupEvents` (cached 24 hours, never throws, keeps the last good list) |
| [`events.ts`](events.ts) | One event shape for the site; `splitEvents` (ended feed events move to Past), `topicsFor`, `summarise`. Tested in `events.test.ts` |
| [`meetup-page.ts`](meetup-page.ts) | Read once a day from the public Meetup pages: `getCommunity` (members and rating from the group page) and `getPastEvents` (every past event from the Past events page, merged with `past-events.ts`). Pure parsers `communityFrom`, `pastEventsFrom`, `mergePast` are tested in `meetup-page.test.ts` with `fixtures/meetup-group.html` and `fixtures/meetup-past.html`. Never throws: falls back to the hand values |
| [`past-events.ts`](past-events.ts) | Hand-kept fallback for past events, and the place for extras Meetup lacks (recording, slides, a local cover) |
| [`when.ts`](when.ts) | Date pieces in IST for event cards |
| [`format.ts`](format.ts) | `formatKpi(n, kind, decimals)`: the value to animate to, the short text and the full text. Members and RSVPs round down to 100 with "+" (3,110 → "3,100+" or "3.1K+"); exact values as is |
| [`format.test.ts`](format.test.ts) | Unit tests for `formatKpi`, run with `npm test` (Node's built-in test runner, no extra packages) |

## KPI rounding rules

| Kind | Rule | Examples |
|---|---|---|
| `members` | Round **down** to the nearest 100, with "+"; full and short forms | 3,121 → `3,100+` / `3.1K+` · 999 → `900+` |
| `rsvps` | Same rule as members | 1,098 → `1,000+` / `1K+` |
| `exact` | Shown as is, with the given decimals | 9 → `9` · 4.6 → `4.6` |

## Updating the numbers

Nothing to do: members, rating, past events and RSVPs refresh from Meetup every 24 hours. If Meetup can't be read, the site shows the hand values in `site.ts` (`community`) and `past-events.ts`; refresh those now and then so the fallback stays close. Add a recording, slides or a cover to an event in `past-events.ts` (by its Meetup link).

## Rules

- **Never invent numbers.** Every KPI is a real Meetup figure.
- **Sample data stays labelled.** `testimonials` are samples until members give permission for real quotes; names read "Sample Member". Events are real, from Meetup.
- **Social links** are the group's official accounts (confirmed 8 Dec 2026). Change them only here.

## See also

- [`components/`](../components/README.md): `StatsBar`, `HomeSections` and the footer render this data
