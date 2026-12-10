# lib/ · Site data and helpers

> One place for every fact the site shows, plus the number formatting for the KPI strip.

[← Back to the project README](../README.md)

## Files

| File | What it holds |
|---|---|
| [`site.ts`](site.ts) | `site`: name, Meetup URL and members-list URL, header nav, footer socials (Meetup, LinkedIn, Instagram), member initials, KPI stats with their source and date. `testimonials` (**sample** quotes), `focus` (the services on the "Our focus" board) |
| [`meetup.ts`](meetup.ts) | Upcoming events from Meetup's public iCal feed: `parseIcs` (pure, tested in `meetup.test.ts` with `fixtures/meetup.ics`) and `fetchMeetupEvents` (cached 24 hours, never throws, keeps the last good list) |
| [`events.ts`](events.ts) | One event shape for the site; `splitEvents` (ended feed events move to Past), `topicsFor`, `summarise`. Tested in `events.test.ts` |
| [`past-events.ts`](past-events.ts) | Past events entered by hand (the iCal feed has none) |
| [`when.ts`](when.ts) | Date pieces in IST for event cards |
| [`format.ts`](format.ts) | `formatKpi(n, kind, decimals)`: the value to animate to, the short text and the full text. Members and RSVPs round down to 100 with "+" (3,110 → "3,100+" or "3.1K+"); exact values as is |
| [`format.test.ts`](format.test.ts) | Unit tests for `formatKpi`, run with `npm test` (Node's built-in test runner, no extra packages) |

## KPI rounding rules

| Kind | Rule | Examples |
|---|---|---|
| `members` | Round **down** to the nearest 100, then K/M with "+" | 3,092 → `3K+` · 3,150 → `3.1K+` · 999 → `900+` |
| `rsvps` | Round **up** to the nearest 50, then K/M, no "+" | 1,059 → `1.1K` · 1,101 → `1.15K` · 12 → `50` |
| `exact` | Shown as is, with the given decimals | 9 → `9` · 4.6 → `4.6` |

## Updating the numbers

1. Open the [Meetup group page](https://www.meetup.com/awsaimlindia/) and its past events list.
2. In `site.ts`, update the raw values in `stats` and set `statsAsOf` to today (`YYYY-MM-DD`). Keep the comment above them accurate.
3. Run `npm test`. The page rounds the numbers for you.

## Rules

- **Never invent numbers.** Every KPI is a real Meetup figure with a date.
- **Sample data stays labelled.** `testimonials` are samples until members give permission for real quotes; names read "Sample Member". Events are real, from Meetup.
- **Social links** are the group's official accounts (confirmed 8 Dec 2026). Change them only here.

## See also

- [`components/`](../components/README.md): `StatsBar`, `HomeSections` and the footer render this data
