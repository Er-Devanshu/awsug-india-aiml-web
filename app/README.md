# app/ · Pages and layout

> The Next.js App Router folder. Every subfolder with a `page.tsx` is a page on the site; `layout.tsx` wraps all of them.

[← Back to the project README](../README.md)

## Routes

| URL | File | What it shows |
|---|---|---|
| `/` | [`page.tsx`](page.tsx) | Home: Hero ("Join on Meetup", "Know more about us") → KPI strip → "What's next" (cream) → "What we build with", the AI system on a circuit board (dark) → "In their words" testimonials (cream) |
| `/about` | [`about/page.tsx`](about/page.tsx) | Header with landmark banner, mission, vision and goals, "Why we're different", India map, "The people behind it". See [`about/README.md`](about/README.md) |
| `/events` | [`events/page.tsx`](events/page.tsx) | Next-up hero with countdown, then Upcoming (live from Meetup, refreshed every 24 hours) and Past events with filters and search. See [`events/README.md`](events/README.md) |
| `/challenges` | [`challenges/page.tsx`](challenges/page.tsx) | Placeholder for hands-on challenges, levels and badges |
| `/code-of-conduct` | [`code-of-conduct/page.tsx`](code-of-conduct/page.tsx) | The community rules, read from [`CODE_OF_CONDUCT.md`](../CODE_OF_CONDUCT.md) |
| `/contact` | [`contact/page.tsx`](contact/page.tsx) | "Let's Connect": six topic tiles, an "Email us" card, direct channels and landmark line art. See [`contact/README.md`](contact/README.md) |
| `/robots.txt` | [`robots.ts`](robots.ts) | Allows all crawlers; points to the sitemap |
| `/sitemap.xml` | [`sitemap.ts`](sitemap.ts) | The finished pages (Challenges stays out while it's a placeholder). Uses `site.url`: set `NEXT_PUBLIC_SITE_URL` when the Cloudflare domain exists |

Any other URL shows Next.js's built-in "page not found".

## Shared files

| File | Purpose |
|---|---|
| [`layout.tsx`](layout.tsx) | Root layout for every page: Inter font, page metadata, skip link, `SiteHeader`, `<main>`, and the footer ([`SiteFooter`](../components/SiteFooter.tsx)) |
| [`globals.css`](globals.css) | Imports Tailwind and the files in [`styles/`](styles/), in order. `styles/base.css` holds the colour tokens for both themes. See the map below |

### What's in `styles/`

| Section | Classes |
|---|---|
| Layout | `.wrap` – the page container. Grows with the screen up to 1600px, side padding `clamp(16px, 4vw, 64px)` |
| Header and buttons | `.site-header`, `.nav-link`, `.btn`, `.btn-hero`, `.btn-ghost` |
| Hero | `.hero-split*` (photo, curved edge), `.hero-note*` (paper note with the looping logo) |
| KPI strip | `.kpi-band`, `.kpi-tile`, `.kpi-stars` |
| Events | `.ev-*`, `.dtile` (date tiles) |
| Our focus | `.fx-*` (board, chips, traces, packets, MLOps loop) |
| Events page | `.evp-*` |
| Testimonials | `.t-*`, `.t-more` (phone-only toggle) |
| Header lamp | `.lamp*` (`styles/lamp.css`): the light/dark switch |
| Logo animation | `.logo-anim` (draws in once), `.logo-loop` (calm loop), `.logo-bold` (thicker lines for small sizes) |
| Inner pages | `.page-sec`, `.page-title`, `.page-lede`, `.page-soon`; Code of Conduct `.cc-*` |

## Rules

- **Colours:** two themes (Devanshu, 13 Dec 2026). Light: cream, charcoal and orange, no blue or purple. Dark: the logo's navy, violet and white, no cream or orange. A rule whose colours change at night is followed by its `:where([data-theme="dark"])` twin: change both.
- **Motion:** no spinning, rotating or bouncing. Every animation turns off under `prefers-reduced-motion`.
- **Section rhythm:** light and dark sections alternate on the home page: cream hero → dark KPI strip → cream events → dark community → cream testimonials → dark footer.
- **Adding a page:** create `app/<name>/page.tsx`, export `metadata` with a title, start with `<PageIntro>`, and add it to `site.nav` in [`lib/site.ts`](../lib/site.ts) if it belongs in the header.

## See also

- [`components/`](../components/README.md): the building blocks these pages use
- [`lib/`](../lib/README.md): site data and number formatting
