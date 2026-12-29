<!-- doc {"title":"Pages and layout","tagline":"Every page on the site, the shared layout, and the rules for adding one","section":"Pages","badges":[["pages","6"],["status","live locally","16A34A"],["updated","13 Dec 2026"]],"links":[["Styles","styles/README.md"],["Components","../components/README.md"],["Site data","../lib/README.md"]]} -->
<!-- header: written by scripts/docs.mjs -->
<a id="top"></a>

<div align="center">

<img src="../assets/brand/readme/banners/app--readme.svg" alt="Pages and layout. Every page on the site, the shared layout, and the rules for adding one" width="100%">

![pages: 6](https://img.shields.io/badge/pages-6-9050E8?style=for-the-badge)
![status: live locally](https://img.shields.io/badge/status-live%20locally-16A34A?style=for-the-badge)
![updated: 13 Dec 2026](https://img.shields.io/badge/updated-13%20Dec%202026-0F1D36?style=for-the-badge)

<sub>[Project README](../README.md) › Pages and layout</sub>

[**Styles**](styles/README.md) · [**Components**](../components/README.md) · [**Site data**](../lib/README.md)

</div>

<details>
<summary><b>📑 Table of contents</b></summary>

- [Routes](#-routes)
- [Shared files](#-shared-files)
- [Adding a page](#-adding-a-page)
- [Design rules](#-design-rules)
- [Done](#-done)
- [What's next](#-whats-next)

</details>

---

<!-- /header -->

> The Next.js App Router folder. Every subfolder with a `page.tsx` is a page on the site, and `layout.tsx` wraps all of them.

## 🗺 Routes

| URL | File | What it shows |
|---|---|---|
| `/` | [`page.tsx`](page.tsx) | Home: hero, KPI strip, "What's next" (events), "What we build with" (clickable map of AWS services), "What our events feel like" (a playable event story, from the door to the group photo, with the nine things members pick when rating us on Meetup). The sample testimonials are off (`site.showTestimonials`) |
| `/about` | [`about/page.tsx`](about/page.tsx) | Landmark skyline, mission, vision and goals, comparison table, India map, people, global network. [Details](about/README.md) |
| `/events` | [`events/page.tsx`](events/page.tsx) | Title beside a changing stack of past banners, the next session as a ticket with a live countdown, upcoming and past sessions with tabs, search and a format filter, then "What to expect" on stock photos. [Details](events/README.md) |
| `/contact` | [`contact/page.tsx`](contact/page.tsx) | "Let's talk.", four contact buttons, skyline image and FAQ. [Details](contact/README.md) |
| `/challenges` | [`challenges/page.tsx`](challenges/page.tsx) | Hidden for now: not in the menu, and the address leads to Home. [Details](challenges/README.md) |
| `/login` | [`login/page.tsx`](login/page.tsx) | Sign in with Google, LinkedIn or GitHub. Callback and sign-out live in [`auth/`](auth/) |
| `/welcome` | [`welcome/page.tsx`](welcome/page.tsx) | First visit: confirm name, pick a username, 18-or-over answer, agree to the Code of Conduct and Privacy notice |
| `/dashboard` | [`dashboard/page.tsx`](dashboard/page.tsx) | Member home and [`/dashboard/profile`](dashboard/profile/page.tsx) (details, photo, rankings, authenticator app, delete account) |
| `/admin` | [`admin/page.tsx`](admin/page.tsx) | Admins and leaders, with an authenticator code from the last 12 hours: read-only member list |
| `/leaders` | [`leaders/page.tsx`](leaders/page.tsx) | Community Leaders, with an authenticator code from the last 12 hours: overview, members and roles, activity log. Only the Super admin switches pages, in `/super` |
| `/privacy` | [`privacy/page.tsx`](privacy/page.tsx) | Draft privacy notice. Not in the menu; linked from sign-in and the first visit |

The signed-in pages above (all but `/privacy`) answer "page not found" unless member sign-in is on: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` and `NEXT_PUBLIC_LOGIN_ENABLED=true` (see [`.env.example`](../.env.example)). [`../proxy.ts`](../proxy.ts) refreshes the session on those routes only, so the public pages stay static.
| `/code-of-conduct` | [`code-of-conduct/page.tsx`](code-of-conduct/page.tsx) | The community rules, read from [`CODE_OF_CONDUCT.md`](../CODE_OF_CONDUCT.md). [Details](code-of-conduct/README.md) |
| Any broken link | [`not-found.tsx`](not-found.tsx) | "Page not found", with buttons to Meetup and home |
| `/robots.txt` | [`robots.ts`](robots.ts) | Allows all crawlers and points to the sitemap |
| `/sitemap.xml` | [`sitemap.ts`](sitemap.ts) | The five finished pages. Challenges stays out while it is hidden |

All pages are static. `/` and `/events` set `revalidate = 300`: events are re-read from Meetup every 5 minutes, members, rating, banners and RSVPs every hour (timings in [`lib/refresh.ts`](../lib/refresh.ts)).

<p align="right"><a href="#top">↑ back to top</a></p>

## 🧱 Shared files

| File | Purpose |
|---|---|
| [`layout.tsx`](layout.tsx) | Wraps every page: Inter font, page metadata, the inline theme script, skip link, [`SiteHeader`](../components/SiteHeader.tsx), `<main id="main">` and [`SiteFooter`](../components/SiteFooter.tsx) |
| [`globals.css`](globals.css) | Imports Tailwind, then the 11 files in [`styles/`](styles/README.md), in order. It holds no rules of its own |
| [`icon.svg`](icon.svg), [`apple-icon.png`](apple-icon.png) | Browser tab and iPhone home screen icons, made by [`scripts/brand-icons.mjs`](../scripts/brand-icons.mjs) |

> [!NOTE]
> The sitemap, robots file and page metadata use `site.url`. Until `NEXT_PUBLIC_SITE_URL` is set, that is `http://localhost:3000`.

<p align="right"><a href="#top">↑ back to top</a></p>

## 🎯 Adding a page

1. Create `app/<name>/page.tsx` and export `metadata = pageMeta(path, title, description)` from [`lib/seo.ts`](../lib/seo.ts). It adds the canonical address and the link preview.
2. For a simple page, start with [`PageIntro`](../components/PageIntro.tsx). Add `soon` while it is a placeholder.
3. If it belongs in the header, add it to `site.nav` in [`lib/site.ts`](../lib/site.ts).
4. When it is finished, add it to [`sitemap.ts`](sitemap.ts).
5. Check it in both themes, on a phone width, and with reduced motion on.

<p align="right"><a href="#top">↑ back to top</a></p>

## 🎨 Design rules

- **Colours:** light is cream, charcoal and orange. Dark is the original logo's navy, violet and white. How to write both is in [`styles/`](styles/README.md).
- **Rhythm on the home page (light theme):** cream hero, dark KPI strip, cream events, the services map on a slightly deeper cream, the cream event story, dark footer.
- **Motion:** calm, with no spinning or bouncing. The team photos on About pop out of their frames on purpose. Everything stays still under `prefers-reduced-motion`.

<p align="right"><a href="#top">↑ back to top</a></p>

## ✅ Done

- Home, About, Events, Contact and Code of Conduct, in light and dark.
- A placeholder for Challenges, hidden for now.
- `robots.txt`, `sitemap.xml`, link previews, structured data and our own "page not found".

<p align="right"><a href="#top">↑ back to top</a></p>

## 🔜 What's next

- Privacy page.
- The real Challenges page and event detail pages.
- Login and the member area.

<!-- footer: written by scripts/docs.mjs -->
---

<div align="center">

<img src="../assets/brand/readme/footer.svg" alt="" width="100%">

**Made with 💜 by the AWS User Group India AI/ML community**

<sub><a href="#top">↑ back to top</a> · <a href="../README.md">Project README</a></sub>

</div>
