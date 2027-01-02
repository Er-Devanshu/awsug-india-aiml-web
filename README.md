<a id="top"></a>

<div align="center">

<a href="https://www.meetup.com/awsaimlindia/"><img src="assets/brand/readme/banners/readme-hero.svg" alt="AWS User Group India AI/ML. Learn, build and share AI/ML on AWS, together. Join the next session on Meetup." width="100%"></a>

[![Join on Meetup](https://img.shields.io/badge/join-on%20Meetup-9050E8?style=for-the-badge&logo=meetup&logoColor=white)](https://www.meetup.com/awsaimlindia/)
[![Free](https://img.shields.io/badge/sessions-free-B05EF8?style=for-the-badge)](https://www.meetup.com/awsaimlindia/)
[![License](https://img.shields.io/badge/license-MIT-0F1D36?style=for-the-badge)](LICENSE)
[![Status](https://img.shields.io/badge/status-built%2C%20not%20online%20yet-16A34A?style=for-the-badge)](#-project-status)

[![Next.js](https://img.shields.io/badge/Next.js_16-000000?style=flat-square&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React_19-20232A?style=flat-square&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript_strict-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Node.js_22+-5FA04E?style=flat-square&logo=nodedotjs&logoColor=white)](https://nodejs.org/)

[**Join on Meetup**](https://www.meetup.com/awsaimlindia/) · [**What's done**](#-whats-done-so-far) · [**What's next**](#-whats-next) · [**Run it locally**](#-getting-started)

</div>

<br>

<details>
<summary><b>📑 Table of contents</b></summary>

- [About](#-about)
- [Project status](#-project-status)
- [What's done so far](#-whats-done-so-far)
- [What's next](#-whats-next)
- [Architecture](#-architecture)
- [Tech stack](#-tech-stack)
- [Quality bar](#-quality-bar)
- [Security](#-security)
- [Repository structure](#-repository-structure)
- [Getting started](#-getting-started)
- [Brand](#-brand)
- [Contributing](#-contributing)
- [FAQ](#-faq)
- [Community Leaders](#-community-leaders)
- [License](#-license)

</details>

---

## 🌏 About

**AWS User Group India AI/ML** is a free, official AWS User Group, led by the community, for people who build with **machine learning, generative AI, data science and MLOps on AWS**. It has more than **3,000 members** and runs about **two sessions a month**, mostly online in the evening (IST) so anyone in India can join after work or classes.

This repository is the group's official website: who we are, what's coming up and how to take part. Events, member count and rating come from Meetup and refresh on their own (events every 5 minutes), with no manual work.

<table>
<tr>
<td align="center" width="25%"><h3>6</h3><sub>pages built</sub></td>
<td align="center" width="25%"><h3>2</h3><sub>themes, light and dark</sub></td>
<td align="center" width="25%"><h3>Daily</h3><sub>refresh from Meetup</sub></td>
<td align="center" width="25%"><h3>3</h3><sub>runtime packages</sub></td>
</tr>
</table>

> [!IMPORTANT]
> **No AI features in the product.** We build *for* an AI/ML community. The website itself has no chatbots, LLM calls, AI recommendations or profiling.

**Mission:** to build India's most active AI/ML community on AWS, where builders learn together, share openly and grow through each other.

<p align="right"><a href="#top">↑ back to top</a></p>

## 🚦 Project status

Updated 15 December 2026.

```mermaid
flowchart LR
  A["✅ Plan<br/>and design"]:::done --> B["✅ Website<br/>pages"]:::done --> C["✅ Live data<br/>from Meetup"]:::done --> D["✅ Light and<br/>dark themes"]:::done --> E["🔜 Launch"]:::next --> F["Login and<br/>member features"]
  classDef done fill:#9050E8,stroke:#B05EF8,color:#ffffff
  classDef next fill:#16264A,stroke:#B05EF8,color:#ffffff,stroke-dasharray: 4 3
```

| | |
|---|---|
| **Now** | The site is live on Vercel at [awsug-india-aiml-web.vercel.app](https://awsug-india-aiml-web.vercel.app/) |
| **Next** | Set its public address on Vercel, add automatic checks on every change, then member logins (Supabase) |
| **Waiting on** | `NEXT_PUBLIC_SITE_URL` set in Vercel, and a Supabase account owned by the community email |

<p align="right"><a href="#top">↑ back to top</a></p>

## 📦 What's done so far

### Pages

| Page | What it shows |
|---|---|
| 🏠 **Home** `/` | Hero, live figures from Meetup, the next events, "What we build with" as a clickable map of AWS services, a looping, tappable story of what our events feel like |
| 👥 **About** `/about` | Landmark skyline, mission, vision and goals, how we differ, a map of India, the Community Leaders, our place in the global network |
| 📅 **Events** `/events` | The next event with a live countdown, then every upcoming and past event with search and filters |
| 💬 **Contact** `/contact` | Meetup, Instagram, LinkedIn and Email in one place, plus answers to common questions. No form, so nothing is collected |
| 📜 **Code of Conduct** `/code-of-conduct` | Built straight from [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md), so the page and the file never differ |
| 🎮 **Challenges** `/challenges` | Hidden until it's ready |

### Features

| Area | What works today |
|---|---|
| **Live Meetup data** | Upcoming events, past events, RSVPs, member count and rating, events re-read every 5 minutes, the rest hourly. If Meetup can't be reached, the site shows the last good data or hand-kept values |
| **Light and dark** | The bulb from our logo hangs in the header. Pull it or click it and the page changes theme. The choice is remembered, and it works from the keyboard |
| **Every screen size** | Checked from 390 px phones to 2560 px monitors with no sideways scrolling |
| **Motion** | Every animation stops for visitors who ask their device for reduced motion |
| **Search engines** | Page titles and descriptions, `robots.txt` and `sitemap.xml` |
| **Ready for login** | The header has a place for a "Log in" button. It stays hidden until the login page exists |
| **Brand** | Full logo kit in four colourways, colour tokens for both themes, app icons |
| **Docs** | Every folder has a README on one template, checked by a script |

<details>
<summary><b>How it got here</b></summary>

| Date | Step |
|---|---|
| 7 Dec 2026 | Planning: requirements, architecture, security, design system and wireframes |
| 8–9 Dec 2026 | Next.js project, Home page, brand kit and first versions of the other pages |
| 10 Dec 2026 | Events page with live data from Meetup; About page with skyline and map |
| 11 Dec 2026 | Contact page, Code of Conduct page and footer; member count, rating and past events read from Meetup |
| 13 Dec 2026 | Dark theme and the bulb switch; unused code removed; all documentation rewritten |

</details>

> [!NOTE]
> The testimonials are **samples**, named "Sample Member A" to "E", and are hidden (`showTestimonials: false` in `lib/site.ts`). Home shows what our events feel like instead. Real quotes can replace the samples once members agree to be quoted.

<p align="right"><a href="#top">↑ back to top</a></p>

## 🔜 What's next

### To launch

- [x] Put the site on Vercel (live at awsug-india-aiml-web.vercel.app)
- [ ] Set its public address (`NEXT_PUBLIC_SITE_URL` in Vercel's environment variables)
- [ ] Run the type check, tests and build automatically on every change
- [x] Add the group's contact email (awsusergroupindiaaiml@gmail.com, set in `lib/site.ts`)
- [x] Add a preview image for links shared on LinkedIn, WhatsApp and Instagram
- [x] Add our own "page not found" page
- [ ] Add a privacy page
- [x] Add security headers
- [ ] Add a full Content Security Policy for scripts
- [ ] Check the site in Safari, Firefox and on real phones, and add browser tests
- [ ] Replace the sample testimonials with real ones, with permission

### After launch

- [ ] Challenges page with levels and badges
- [ ] A page for each event
- [ ] Login and a member area
- [ ] Learning hub with recordings and resources
- [ ] Editing for the Community Leaders without touching code
- [ ] Quizzes, recognition and gamification

A database arrives with login and member features. The order of the second list isn't decided yet.

<p align="right"><a href="#top">↑ back to top</a></p>

## 🧱 Architecture

Every page is built ahead of time as static HTML. Home and Events are rebuilt in the background when their Meetup data is due: events every 5 minutes, members, rating, banners and RSVPs every hour (`lib/refresh.ts`). There is no database and no server code to look after.

```mermaid
flowchart LR
  V["👤 Visitor"] -- HTTPS --> W["Website<br/>static pages"]
  subgraph Meetup["Meetup, public pages only"]
    F["Calendar feed<br/>upcoming events"]
    G["Group page<br/>members, rating"]
    P["Past events page<br/>events, RSVPs"]
  end
  W -- "every 5 min" --> F
  W -- "hourly" --> G
  W -- "every 5 min" --> P
  H["Hand-kept values<br/>in lib/"] -. "if Meetup is down" .-> W
  V -- RSVP --> M["meetup.com"]
```

| Decision | Why |
|---|---|
| **Static pages refreshed in the background** | Fast, nothing to break at night, and Meetup gets a few hundred small requests a day at most |
| **No database for now** | Meetup already holds the events. A database is planned when members can log in |
| **RSVPs stay on Meetup** | One guest list, and no member data on our side |
| **Vercel for hosting** | Free Hobby plan, deploys from the GitHub repository, refreshes pages in the background |

<p align="right"><a href="#top">↑ back to top</a></p>

## 🧰 Tech stack

| Layer | Technology | State |
|---|---|:-:|
| **Framework** | Next.js 16 (App Router), React 19 | ✅ |
| **Language** | TypeScript, strict, with unused code treated as an error | ✅ |
| **Styling** | Tailwind CSS 4 and plain CSS, one file per area | ✅ |
| **Tests** | Node's built-in test runner | ✅ |
| **Data** | Meetup's public calendar feed and pages | ✅ |
| **Hosting** | Vercel (Hobby plan) | ✅ |
| **Checks on every change** | GitHub Actions | 🔜 |
| **Browser tests** | Playwright with axe | 🔜 |
| **Database and login** | Supabase (PostgreSQL) | 🔜 |

<p align="right"><a href="#top">↑ back to top</a></p>

## 🎯 Quality bar

| Area | Target | Today |
|---|---|---|
| **Accessibility** | WCAG 2.2 AA | Keyboard use, skip link, reduced motion and contrast looked after in both themes; full audit to come |
| **Layout** | Works from 390 px to 2560 px | ✅ 5 pages and the "page not found" page, 7 widths, 2 themes |
| **Performance** | Lighthouse 90 or more on mobile | To be measured once the site is online |
| **Freshness** | New Meetup events show within about 5 minutes | ✅ |
| **Resilience** | Stays up when Meetup is down | ✅ |
| **Cost** | ₹0 a month on free tiers | ✅ planned hosting is free |

<p align="right"><a href="#top">↑ back to top</a></p>

## 🔐 Security

- **Little to steal:** no tracking, and visitors leave nothing but their theme, in their own browser. Members who sign in share the details listed in the [Privacy notice](app/privacy/page.tsx), kept in Supabase.
- **Untrusted input:** text from Meetup is shown as plain text, never as HTML.
- **No secrets in the code:** the site needs no keys today.
- **Few dependencies:** three runtime packages, pinned by a lockfile.

Found a vulnerability? Please follow our [security policy](SECURITY.md) and **don't open a public issue**.

<p align="right"><a href="#top">↑ back to top</a></p>

## 📁 Repository structure

Every folder has its own README.

```text
.
├── app/                      # pages, layout and styles
│   ├── about/  challenges/  code-of-conduct/  contact/  events/
│   ├── styles/               # one CSS file per area, both themes
│   ├── layout.tsx            # header, footer, fonts, saved theme
│   ├── page.tsx              # home page
│   └── robots.ts · sitemap.ts
├── components/               # React building blocks
├── lib/                      # site data, Meetup readers, helpers and tests
├── public/images/            # photos, event banners, credits
├── scripts/                  # generators for icons, maps, skyline and these docs
├── assets/brand/             # logo kit, colour tokens, README artwork
├── CODE_OF_CONDUCT.md · CONTRIBUTING.md · SECURITY.md · LICENSE
└── package.json
```

| Folder | Read this for |
|---|---|
| [`app/`](app/README.md) | Every page and route, and how to add one |
| [`app/styles/`](app/styles/README.md) | How the light and dark themes work |
| [`components/`](components/README.md) | What each building block does |
| [`lib/`](lib/README.md) | Where the numbers, links and events come from |
| [`public/`](public/README.md) | Photos and their [credits](public/images/CREDITS.md) |
| [`scripts/`](scripts/README.md) | Rebuilding icons, maps, the skyline and the docs |
| [`assets/`](assets/README.md) | Logos, colours and brand rules |

Planning documents stay in a private folder on the Community Leaders' machines; see [`.gitignore`](.gitignore).

<p align="right"><a href="#top">↑ back to top</a></p>

## 🚀 Getting started

You need **Node.js 22 or newer**.

```bash
git clone https://github.com/Er-Devanshu/awsug-india-aiml-web.git
cd awsug-india-aiml-web
npm install
npm run dev          # http://localhost:3000
```

| Command | What it does |
|---|---|
| `npm run dev` | Local server with instant reload |
| `npm test` | Unit tests in `lib/` |
| `npm run typecheck` | TypeScript check, including unused code |
| `npm run build` | Production build of every page |
| `npm start` | Serves the production build |
| `npm run docs` | Puts every Markdown file back on the shared template |
| `npm run docs:check` | Checks the template and every link, changes nothing |

<details>
<summary><b>Common changes</b></summary>

| To change | Edit |
|---|---|
| Menu, social links, contact email, login button | [`lib/site.ts`](lib/site.ts) |
| Testimonials (and the switch that shows them) and the "What we build with" map | [`lib/site.ts`](lib/site.ts) |
| What our events feel like, on Home (chapters and the nine moments) | [`lib/story.ts`](lib/story.ts) |
| A recording, slides or banner for a past event | [`lib/past-events.ts`](lib/past-events.ts) |
| Questions on the Contact page | [`components/contact/topics.ts`](components/contact/topics.ts) |
| Colours of either theme | [`app/styles/base.css`](app/styles/base.css) |
| The public address of the site | The `NEXT_PUBLIC_SITE_URL` setting at build time |

</details>

<p align="right"><a href="#top">↑ back to top</a></p>

## 🎨 Brand

| Theme | Colours |
|---|---|
| **Light** (default) | ![cream](https://img.shields.io/badge/cream-FBF6EF-FBF6EF?style=flat-square) ![ink](https://img.shields.io/badge/ink-17130F-17130F?style=flat-square) ![orange](https://img.shields.io/badge/orange-F27A1A-F27A1A?style=flat-square) |
| **Dark** | ![navy](https://img.shields.io/badge/navy-0F1C35-0F1C35?style=flat-square) ![violet](https://img.shields.io/badge/violet-A45BF7-A45BF7?style=flat-square) ![white](https://img.shields.io/badge/white-F5F5F7-F5F5F7?style=flat-square) |

The dark theme uses the colours of the original logo. Logos are in the [logo kit](assets/brand/logo-kit/README.md), and every colour is listed in the [brand tokens](assets/brand/brand-tokens.md).

> [!CAUTION]
> We don't use the official AWS logo as a design element. See [`assets/brand/aws-official/`](assets/brand/aws-official/README.md).

<p align="right"><a href="#top">↑ back to top</a></p>

## 🤝 Contributing

The best ways to help today are to **join a session, give a talk or volunteer** on [Meetup](https://www.meetup.com/awsaimlindia/). For code, read the [contributing guide](CONTRIBUTING.md) and the [Code of Conduct](CODE_OF_CONDUCT.md) first. Only maintainers merge to `main`.

<p align="right"><a href="#top">↑ back to top</a></p>

## ❓ FAQ

<details>
<summary><b>Is this an official AWS website?</b></summary>

It's the official website of AWS User Group India AI/ML, an official AWS User Group led by the community and supported by AWS, and part of the Global AWS User Group Community. The website itself isn't run by Amazon or AWS. AWS and related marks are trademarks of Amazon.com, Inc. or its affiliates.
</details>

<details>
<summary><b>Why no AI features on an AI/ML community site?</b></summary>

The site's job is to inform and connect people. Keeping AI out of it means no hidden data use and no profiling. The AI/ML happens in our sessions.
</details>

<details>
<summary><b>How do events get onto the site?</b></summary>

The site reads the group's own public pages on Meetup on a timer (events every 5 minutes, the rest hourly): the calendar feed for upcoming events, and the group and Past events pages for figures and history. It needs no Meetup login or key.
</details>

<details>
<summary><b>Do I need an account?</b></summary>

No. RSVPs happen on Meetup.
</details>

<p align="right"><a href="#top">↑ back to top</a></p>

## 👥 Community Leaders

<table>
<tr>
<td align="center" width="220"><img src="assets/brand/readme/avatar-dt.svg" width="88" alt=""><br><b>Devanshu Tayal</b><br><sub>Community Leader</sub></td>
<td align="center" width="220"><img src="assets/brand/readme/avatar-pk.svg" width="88" alt=""><br><b>Priyanka Khatri</b><br><sub>Community Leader</sub></td>
</tr>
</table>

<div align="center">

[**Meetup**](https://www.meetup.com/awsaimlindia/) · [**LinkedIn**](https://www.linkedin.com/company/aws-user-group-india-ai-ml/) · [**Instagram**](https://www.instagram.com/aws_ug_india_aiml/)

</div>

<p align="right"><a href="#top">↑ back to top</a></p>

## 📄 License

The code is released under the [MIT License](LICENSE). Photos keep their own licences, listed in the [image credits](public/images/CREDITS.md).

---

<div align="center">

<img src="assets/brand/readme/footer.svg" alt="" width="100%">

**Made with 💜 by the AWS User Group India AI/ML community**

<sub>AWS User Group India AI/ML is an official AWS User Group, led by the community and supported by AWS.<br>AWS and related marks are trademarks of Amazon.com, Inc. or its affiliates.</sub>

<p><a href="#top">↑ back to top</a></p>

</div>
