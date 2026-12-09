# components/ · React components

> The building blocks of every page. Server components by default; the ones marked **client** run in the browser (scroll effects, menus, toggles).

[← Back to the project README](../README.md)

## Site shell

| File | Type | What it does |
|---|---|---|
| [`SiteHeader.tsx`](SiteHeader.tsx) | client | Fixed header: logo on the left, About · Events · Challenges in the centre, "Join on Meetup" on the right. Shrinks and blurs on scroll. On the home page the Join button appears only after you scroll past the hero, so one Join button shows at a time. Phone menu with a toggle button |
| [`PageIntro.tsx`](PageIntro.tsx) | server | Top block for inner pages: eyebrow, title, intro text, optional "Full page coming soon" chip, Join on Meetup and Back to home buttons |

## Home page

| File | Type | What it does |
|---|---|---|
| [`Hero.tsx`](Hero.tsx) | server | Split hero: headline and buttons on cream (left), photo with a curved painted edge (right), paper note with the looping logo. Renders `StatsBar` underneath |
| [`StatsBar.tsx`](StatsBar.tsx) | server | Dark KPI strip: Members, Meetup rating (with stars), Events hosted, Event RSVPs, plus "Source: Meetup, as of …" |
| [`HomeSections.tsx`](HomeSections.tsx) | server | `UpcomingEvents` (dark events panel on cream), `Community` (photo panel, member initials, "See who's joining"), `Testimonials` (bento grid and the "Share your story" card). Also the shared `SectionHead` |
| [`MoreStories.tsx`](MoreStories.tsx) | client | Wraps the testimonials grid. On phones shows 3 cards and a "More stories ↓" button; all 5 stay in the HTML for search engines |

## Motion and helpers

| File | Type | What it does |
|---|---|---|
| [`CountUp.tsx`](CountUp.tsx) | client | Counts a number up once when it scrolls into view, then shows the formatted text (e.g. "3K+"). Shows the final text straight away on the server and under reduced motion |
| [`Reveal.tsx`](Reveal.tsx) | client | Fades and lifts its children in once when they scroll into view |
| [`DaysUntil.tsx`](DaysUntil.tsx) | client | "today", "tomorrow" or "in N days", worked out in the browser so it never goes stale |
| [`AnimatedLogo.tsx`](AnimatedLogo.tsx) | server | The logo as inline SVG: full logo or hexagon mark only (`mark`). Animation comes from the class you pass (`logo-anim`, `logo-loop`, `logo-bold`). `LogoMark` is a static version, currently unused |
| [`logo-art.ts`](logo-art.ts) | data | The logo's SVG markup as a string, with `lg-*` classes (hexagon, bulb, rays, clouds, sparkles) that the CSS animations target. Colours come from `--logo-primary`, `--logo-accent`, `--logo-line` |
| [`Icon.tsx`](Icon.tsx) | server | Outline icon set (24×24, stroke): arrow, calendar, users, heart, pin, star, ticket, menu, close |
| [`BrandIcon.tsx`](BrandIcon.tsx) | server | Official filled logos for Meetup, LinkedIn and Instagram (from [Simple Icons](https://simpleicons.org), CC0) used in the footer |

## Rules

- **Data comes from [`lib/site.ts`](../lib/site.ts)**; never hard-code numbers, links or names in a component.
- **No invented numbers.** KPIs are real Meetup figures; events and testimonials are sample data and must stay labelled "Sample".
- **Motion:** fades, slides and count-ups only. No spinning, rotating or bouncing; every effect respects `prefers-reduced-motion`.
- **Accessibility:** decorative SVGs get `aria-hidden`, photos get real alt text, interactive toggles use `aria-expanded`.
- **New icons:** outline UI icons go in `Icon.tsx`; brand logos go in `BrandIcon.tsx`.

## See also

- [`app/`](../app/README.md): where these components are used, and the CSS for each one in `globals.css`
- [`lib/`](../lib/README.md): the data they render
