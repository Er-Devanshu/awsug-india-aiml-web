# lib/ · Site data and helpers

> One place for every fact the site shows, plus the number formatting for the KPI strip.

[← Back to the project README](../README.md)

## Files

| File | What it holds |
|---|---|
| [`site.ts`](site.ts) | `site`: name, Meetup URL and members-list URL, header nav, footer socials (Meetup, LinkedIn, Instagram), member initials, KPI stats with their source and date. `getUpcomingEvents()` (**sample** events) and `testimonials` (**sample** quotes) |
| [`format.ts`](format.ts) | `formatKpi(n, kind, decimals)`: turns a raw number into the value to animate to and the text to show |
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
- **Sample data stays labelled.** `getUpcomingEvents()` and `testimonials` are samples until the Meetup sync and members' permission arrive; the page labels them "Sample".
- **Social links** are the group's official accounts (confirmed 8 Dec 2026). Change them only here.

## See also

- [`components/`](../components/README.md): `StatsBar`, `HomeSections` and the footer render this data
