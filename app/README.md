# app/ · Pages and layout

> The Next.js App Router folder. Every subfolder with a `page.tsx` is a page on the site; `layout.tsx` wraps all of them.

[← Back to the project README](../README.md)

## Routes

| URL | File | What it shows |
|---|---|---|
| `/` | [`page.tsx`](page.tsx) | Home: Hero → KPI strip → Upcoming Events → Community → Testimonials |
| `/about` | [`about/page.tsx`](about/page.tsx) | Short intro to the community. Full page coming soon |
| `/events` | [`events/page.tsx`](events/page.tsx) | Intro plus the Upcoming Events panel (sample data until the Meetup sync) |
| `/challenges` | [`challenges/page.tsx`](challenges/page.tsx) | Placeholder for hands-on challenges, levels and badges |
| `/code-of-conduct` | [`code-of-conduct/page.tsx`](code-of-conduct/page.tsx) | The community rules, read from [`CODE_OF_CONDUCT.md`](../CODE_OF_CONDUCT.md) |

Any other URL shows Next.js's built-in "page not found".

## Shared files

| File | Purpose |
|---|---|
| [`layout.tsx`](layout.tsx) | Root layout for every page: Inter font, page metadata, skip link, `SiteHeader`, `<main>`, and the footer (Code of Conduct, Meetup, LinkedIn, Instagram, "Not an official AWS website") |
| [`globals.css`](globals.css) | Tailwind v4 `@theme` colour tokens and every component style. See the map below |

### What's in `globals.css`

| Section | Classes |
|---|---|
| Layout | `.wrap` – the page container. Grows with the screen up to 1600px, side padding `clamp(16px, 4vw, 64px)` |
| Header and buttons | `.site-header`, `.nav-link`, `.btn`, `.btn-primary`, `.btn-hero`, `.btn-ghost` |
| Hero | `.hero-split*` (photo, curved edge), `.hero-note*` (paper note with the looping logo) |
| KPI strip | `.kpi-band`, `.kpi-tile`, `.kpi-stars`, `.kpi-source` |
| Events | `.ev-*`, `.dtile` (date tiles) |
| Community | `.cm-*` |
| Testimonials | `.t-*`, `.t-cta` (story card), `.t-more` (phone-only toggle) |
| Logo animation | `.logo-anim` (draws in once), `.logo-loop` (calm loop), `.logo-bold` (thicker lines for small sizes) |
| Inner pages | `.page-sec`, `.page-title`, `.page-lede`, `.page-soon`, `.coc` |

## Rules

- **Colours:** cream, charcoal and orange only. No blue or purple on the site.
- **Motion:** no spinning, rotating or bouncing. Every animation turns off under `prefers-reduced-motion`.
- **Section rhythm:** light and dark sections alternate on the home page: cream hero → dark KPI strip → cream events → dark community → cream testimonials → dark footer.
- **Adding a page:** create `app/<name>/page.tsx`, export `metadata` with a title, start with `<PageIntro>`, and add it to `site.nav` in [`lib/site.ts`](../lib/site.ts) if it belongs in the header.

## See also

- [`components/`](../components/README.md): the building blocks these pages use
- [`lib/`](../lib/README.md): site data and number formatting
