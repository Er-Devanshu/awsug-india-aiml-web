<a id="top"></a>

<div align="center">

<a href="https://www.meetup.com/awsaimlindia/"><img src="assets/brand/readme/banners/readme-hero.svg" alt="AWS User Group India AI/ML. Learn, build and share AI/ML on AWS, together. Join the next session on Meetup." width="100%"></a>

[![Join on Meetup](https://img.shields.io/badge/join-on%20Meetup-9050E8?style=for-the-badge&logo=meetup&logoColor=white)](https://www.meetup.com/awsaimlindia/)
[![Free](https://img.shields.io/badge/sessions-free-B05EF8?style=for-the-badge)](https://www.meetup.com/awsaimlindia/)
[![License](https://img.shields.io/badge/license-MIT-0F1D36?style=for-the-badge)](LICENSE)
[![Cost](https://img.shields.io/badge/infra-%E2%82%B90%2Fmonth-16A34A?style=for-the-badge)](#-architecture)

[![Next.js](https://img.shields.io/badge/Next.js-000000?style=flat-square&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?style=flat-square&logo=supabase&logoColor=white)](https://supabase.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Cloudflare Workers](https://img.shields.io/badge/Cloudflare_Workers-F38020?style=flat-square&logo=cloudflareworkers&logoColor=white)](https://workers.cloudflare.com/)
[![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-2088FF?style=flat-square&logo=githubactions&logoColor=white)](https://github.com/features/actions)
[![Playwright](https://img.shields.io/badge/Playwright-2EAD33?style=flat-square&logo=playwright&logoColor=white)](https://playwright.dev/)
[![OWASP ASVS L2](https://img.shields.io/badge/OWASP-ASVS%20L2-000000?style=flat-square&logo=owasp&logoColor=white)](#-security)
[![WCAG 2.2 AA](https://img.shields.io/badge/WCAG-2.2%20AA-2F80ED?style=flat-square)](#-quality-bar)

[**Join on Meetup**](https://www.meetup.com/awsaimlindia/) · [**What's done**](#-whats-done-so-far) · [**Architecture**](#-architecture) · [**Roadmap**](#-roadmap)

</div>

<br>

<details>
<summary><b>📑 Table of contents</b></summary>

- [About](#-about)
- [Why this exists](#-why-this-exists)
- [Project status](#-project-status)
- [What's done so far](#-whats-done-so-far)
- [Release 1 features](#-release-1-features)
- [Architecture](#-architecture)
- [Data model](#-data-model)
- [Tech stack](#-tech-stack)
- [Quality bar](#-quality-bar)
- [Security](#-security)
- [How we build](#-how-we-build)
- [Team and governance](#-team-and-governance)
- [Roadmap](#-roadmap)
- [Repository structure](#-repository-structure)
- [Getting started](#-getting-started)
- [Brand](#-brand)
- [Contributing](#-contributing)
- [FAQ](#-faq)
- [Organisers and community](#-organisers-and-community)
- [License](#-license)

</details>

---

## 🌏 About

**AWS User Group India AI/ML** is a free, community-run group for people who build with **machine learning, generative AI, data science and MLOps on AWS**. We started in **June 2026**, crossed **3,000 members** within six months, and run about **two sessions a month**, mostly online in the evening (IST) so anyone in India can join after work or classes.

This repository is the community's home on the web: who we are, what's coming up, and how to take part, with events that stay current on their own.

<table>
<tr>
<td align="center" width="25%"><h3>3,000+</h3><sub>members</sub></td>
<td align="center" width="25%"><h3>June 2026</h3><sub>founded</sub></td>
<td align="center" width="25%"><h3>~2 / month</h3><sub>sessions</sub></td>
<td align="center" width="25%"><h3>All of India</h3><sub>online and in person</sub></td>
</tr>
</table>

> [!IMPORTANT]
> **No AI features in the product. Ever.** We build *for* an AI/ML community; the website itself ships no chatbots, LLM calls, AI recommendations or profiling.

**Mission:** help builders across India learn, build and share AI and machine learning on AWS, together.
**Vision:** any builder in India, in any city, can go from curious to confident with AI/ML on AWS, through a community that learns in the open.

<p align="right"><a href="#top">↑ back to top</a></p>

## 💡 Why this exists

| Today | With this platform |
|---|---|
| Events, photos and updates are scattered across Meetup, Instagram and LinkedIn | One official home that's easy to find and share |
| New members can't quickly see who we are or what we cover | Clear story, mission, values and organisers |
| Keeping a website up to date costs volunteer time | Events sync from Meetup every 6 hours with zero manual work |
| Community sites are often slow, inaccessible or costly | Pre-rendered at the edge, WCAG 2.2 AA, and ₹0 a month to run |

## 🚦 Project status

```mermaid
flowchart LR
  P0["✅ P0<br/>Docs"]:::done --> P1["P1<br/>Foundations"]:::next --> P2["P2<br/>Public pages"] --> P4["P4<br/>Hardening"] --> P5["🚀 P5<br/>Launch"]
  P1 --> P3["P3<br/>Meetup sync"] --> P4
  classDef done fill:#9050E8,stroke:#B05EF8,color:#ffffff
  classDef next fill:#16264A,stroke:#B05EF8,color:#ffffff,stroke-dasharray: 4 3
```

| | |
|---|---|
| **Now** | Phase 1 under way: the **Home page is built** (Next.js 16, Tailwind v4) with real Meetup numbers, plus first versions of About, Events, Challenges and Code of Conduct |
| **Next** | Meetup iCal sync for real events, full About and Events pages, CI quality gates, preview deploys |
| **Waiting on** | Cloudflare and Supabase accounts, GitHub settings, AWS permission for the AWS logo |

> [!NOTE]
> Phase 0 (documentation) is complete. Pages marked "Full page coming soon" and anything labelled "Sample" on the site are placeholders until real data arrives.

### Built so far (Phase 1)

| Page | What's live locally |
|---|---|
| **Home** | Split hero with an animated logo note · KPI strip with real Meetup figures (3K+ members, 4.6★ rating, 9 events, 1.1K RSVPs) · Upcoming Events panel (sample) · Community panel · Testimonials (sample) · footer with Meetup, LinkedIn and Instagram |
| **About · Events · Challenges** | Branded intro pages; Events also shows the events panel |
| **Code of Conduct** | Rendered straight from [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md) |
| **Quality** | TypeScript strict, unit tests for number formatting, production build, reduced-motion support, no sideways scroll from phone to wide screens |

## 📦 What's done so far

Phase 0 produced a complete, reviewed blueprint **before a single line of application code**. The planning documents stay private with the organisers; this is what's inside them.

<table>
<tr>
<td align="center" width="20%"><h3>60+</h3><sub>planning documents</sub></td>
<td align="center" width="20%"><h3>4</h3><sub>architecture decisions</sub></td>
<td align="center" width="20%"><h3>14</h3><sub>threats modelled</sub></td>
<td align="center" width="20%"><h3>14</h3><sub>ASVS L2 areas mapped</sub></td>
<td align="center" width="20%"><h3>15</h3><sub>Phase 1 tickets ready</sub></td>
</tr>
<tr>
<td align="center"><h3>449</h3><sub>team roles defined</sub></td>
<td align="center"><h3>11</h3><sub>training curricula</sub></td>
<td align="center"><h3>6</h3><sub>pages wireframed</sub></td>
<td align="center"><h3>9</h3><sub>logo colourways</sub></td>
<td align="center"><h3>3</h3><sub>database tables with RLS</sub></td>
</tr>
</table>

| Area | Status | What was delivered |
|---|:-:|---|
| **Product** | ✅ | PRD v1.0 with 7 features, acceptance criteria, non-goals and success metrics; launch copy for Home and About |
| **Architecture** | ✅ | System design, data model with Row Level Security, coding standards, test strategy, 4 ADRs |
| **Security** | ✅ | STRIDE threat model, OWASP ASVS L2 checklist, CSP and header spec, secrets rotation runbook |
| **Governance** | ✅ | Code of Conduct, privacy policy, contact email plan, AWS co-branding request |
| **Design** | ✅ | Design system with contrast-checked tokens, 6 wireframes at phone and desktop sizes, full logo kit |
| **Team** | ✅ | 449-role org with architects and SMEs at every level, operating manual, squad model, training and certification |
| **Infrastructure** | ✅ | ₹0 free-tier plan with limits, upgrade triggers, backups and monitoring |
| **Plans** | ✅ | Phased roadmap and a ready Phase 1 backlog |

<details>
<summary><b>Phase 1 backlog: the first 15 tickets</b></summary>

| ID | Ticket | Gate |
|---|---|---|
| P1-01 | Scaffold Next.js App Router, TypeScript strict, Tailwind, pnpm | Smoke, lint, typecheck |
| P1-02 | ESLint, Prettier, Conventional Commits, PR template, CODEOWNERS | Lint |
| P1-03 | CI: lint → typecheck → unit → integration → build | Pipeline green |
| P1-04 | OpenNext on Cloudflare Workers with a preview per pull request | Preview loads |
| P1-05 | Spike: on-demand revalidation on OpenNext (ADR-0003) | Architect approval |
| P1-06 | Supabase dev and prod, migrations for `events`, `organisers`, `sync_runs` | Integration |
| P1-07 | Row Level Security policies with integration tests | Integration + security review |
| P1-08 | Design tokens to CSS variables and Tailwind theme | Design QA |
| P1-09 | Self-hosted Inter and base typography | Visual |
| P1-10 | Logo kit, favicon, web manifest, Open Graph image | Visual |
| P1-11 | Security headers and CSP baseline | Security scan |
| P1-12 | Playwright, axe and visual testing with a smoke test | E2E |
| P1-13 | Lighthouse CI on every preview | Performance |
| P1-14 | Dependabot, CodeQL, secret scanning, branch protection | Security |
| P1-15 | iCal parser with hostile test fixtures, 90% coverage | Unit |

</details>

<details>
<summary><b>Threat model: 14 threats, each with a control</b></summary>

| # | Threat | Control |
|---|---|---|
| T1 | Script injection through an event description | Allow-list sanitiser, strict CSP, hostile fixtures |
| T2 | Huge or slow feed | 20 s timeout, 2 MB cap, keep last good data |
| T3 | Spoofed feed | HTTPS with TLS verification, fixed host |
| T4 | Service key leaked to the browser or logs | Server-only modules, secret scanning, CI bundle check |
| T5 | Anonymous user reads hidden or writes data | RLS on every table, read-only policies, tests |
| T6 | Anyone calls the revalidate route | Secret header, constant-time compare, POST only, rate limit |
| T7 | Malicious npm package | Lockfile, Dependabot, CodeQL, approval for new dependencies |
| T8 | Account takeover | 2FA everywhere, few admins, branch protection |
| T9 | Defacement through the repository | Required reviews and checks, no force-push |
| T10 | Clickjacking or mixed content | `frame-ancestors 'none'`, HTTPS only, HSTS |
| T11 | Misuse of organiser data | Publish only what organisers approve, removal within 7 days |
| T12 | Breaking Meetup's terms | Public iCal feed only, never scraping |
| T13 | Unknown who changed data | `sync_runs` audit log, documented manual edits |
| T14 | Supabase paused or Meetup down | Cached static pages, alerts on failed runs |

</details>

<details>
<summary><b>Launch content: real events already captured</b></summary>

| Date | Time (IST) | Session | Format |
|---|---|---|---|
| Sat 16 Jan 2027 | 7:00 PM | Building Real-Time Voice Agents with Strands Agents Bidi | Online · upcoming |
| Fri 18 Dec 2026 | 7:00 PM | AI-DLC in practice | Online · upcoming |
| Tue 1 Dec 2026 | 6:30 PM | Combining S3 Vectors and S3 Annotations to Build an Intelligent Audit System | Online · past |
| Sun 29 Nov 2026 | 5:00 PM | Interoperable Voice AI for Healthcare: From Speech to Clinical Intelligence | Online · past |

Upcoming sessions arrive automatically through the sync. Earlier sessions (June to November 2026) are being backfilled by hand.

</details>

<details>
<summary><b>Before Phase 1 can start</b></summary>

- [ ] Final approval of the Phase 0 blueprint
- [ ] Cloudflare account (free plan)
- [ ] Supabase dev and prod projects (free plan)
- [ ] GitHub branch protection and Actions secrets
- [ ] Approval to use Playwright for end-to-end and visual tests

</details>

<p align="right"><a href="#top">↑ back to top</a></p>

## ✨ Release 1 features

| | Feature | What you get |
|:-:|---|---|
| 🏠 | **Home** | Mission, the next event, community stats, recent sessions, join and speaker calls to action |
| 📅 | **Events** | Upcoming and past sessions, IST times, online/venue badges, cancelled state, pagination |
| 🔎 | **Event detail** | Sanitised description, date, time, location and a one-click RSVP on Meetup |
| 👥 | **About us** | Story, mission, vision, values, organisers, ways to get involved |
| 🛡 | **Code of Conduct and Privacy** | Adopts the AWS Code of Conduct, plus our own rules for online and in-person events |
| 🔄 | **Meetup sync** | Reads the group's public **iCal** feed every 6 hours: idempotent, audited, no scraping |
| 🧭 | **SEO and sharing** | Metadata, Open Graph images, sitemap, schema.org `Event` data |

RSVPs stay on Meetup. Release 1 has no user accounts and stores no member data.

## 🧱 Architecture

A **modular monolith** on free tiers. Public pages are pre-rendered and served from the edge, PostgreSQL is the single source of truth, and a scheduled job keeps events current.

```mermaid
flowchart LR
  subgraph Users
    V["👤 Visitor or member"]
  end
  subgraph Edge["Cloudflare edge"]
    W["Next.js on Workers<br/>(OpenNext)"]
  end
  subgraph Data["Supabase"]
    DB[("PostgreSQL<br/>+ Row Level Security")]
    ST[("Storage")]
  end
  subgraph Automation["GitHub Actions"]
    S["⏱ Event sync<br/>every 6 h"]
    B["💾 Weekly backup"]
  end
  M[["Meetup iCal feed"]]
  MU["meetup.com"]

  V -- HTTPS --> W
  W -- "build and revalidate" --> DB
  W --> ST
  S -- "GET public feed" --> M
  S -- "upsert by UID" --> DB
  S -- "revalidate pages" --> W
  B --> DB
  V -- RSVP --> MU
```

<details>
<summary><b>Event sync: step by step</b></summary>

```mermaid
sequenceDiagram
  autonumber
  participant A as GitHub Actions (cron)
  participant M as Meetup iCal
  participant D as Supabase
  participant W as Web app
  A->>D: Start sync run (status = running)
  A->>M: GET public feed (20 s timeout, 2 MB cap)
  M-->>A: VCALENDAR
  A->>A: Parse and validate each VEVENT
  A->>D: Upsert events by UID (one transaction)
  A->>D: Cancel upcoming events missing from 2 runs in a row
  A->>W: POST /api/revalidate (secret header)
  A->>D: Finish run (status = success, counts)
  Note over A,D: On any error: keep the last good data, fail the run, alert maintainers
```

</details>

### Architecture decisions

| ADR | Decision | Status |
|---|---|---|
| **ADR-0001** | Next.js + TypeScript + Tailwind, Supabase Postgres, GitHub Actions; no FastAPI in Release 1 | ✅ Accepted |
| **ADR-0002** | Cloudflare Workers hosting (Vercel fallback); one Postgres database; no D1, no KV in Release 1 | ✅ Accepted |
| **ADR-0003** | Static generation with on-demand revalidation after each sync | 📝 Proposed |
| **ADR-0004** | 6-hourly iCal sync: idempotent upserts, cancellation rule, alerts | 📝 Proposed |

## 🗃 Data model

```mermaid
erDiagram
  EVENTS {
    uuid id PK
    text source "meetup_ical or manual"
    text source_uid UK "iCal UID"
    text slug UK
    text title
    text description
    timestamptz starts_at
    timestamptz ends_at
    text location
    boolean is_online
    text meetup_url
    text status "scheduled or cancelled"
    int missed_syncs
    boolean is_visible
  }
  ORGANISERS {
    uuid id PK
    text name
    text role
    text photo_path
    text linkedin_url
    int sort_order
    boolean is_visible
  }
  SYNC_RUNS {
    uuid id PK
    timestamptz started_at
    timestamptz finished_at
    text status
    int items_seen
    int items_upserted
    int items_cancelled
    text error
  }
```

Row Level Security is on for every table: the public can read visible rows only, and only the sync job writes.

## 🧰 Tech stack

| Layer | Technology | Why |
|---|---|---|
| **Frontend** | Next.js (App Router), React, TypeScript (strict), Tailwind CSS | Server rendering for speed and SEO; scales to member features |
| **Hosting** | Cloudflare Workers via OpenNext · Vercel fallback | Edge locations across India, unlimited free static assets |
| **Database** | Supabase PostgreSQL + Row Level Security | Relational source of truth with built-in access control |
| **Storage** | Supabase Storage → Cloudflare R2 when media grows | Free to start, no egress fees later |
| **Automation** | GitHub Actions | CI, 6-hourly sync, weekly backups in one place |
| **Testing** | Vitest · Playwright · axe-core · Lighthouse CI | Unit to end-to-end, visual, accessibility and performance |
| **Security** | CodeQL · Dependabot · secret scanning · strict CSP | Shift-left security on every pull request |
| **Analytics** | Cloudflare Web Analytics | Cookie-less and privacy-friendly |
| **Later** | FastAPI · Supabase Auth | Member and admin features |

## 🎯 Quality bar

| Area | Target |
|---|---|
| ⚡ Performance | Lighthouse ≥ 90 on mobile · Largest Contentful Paint < 2.5 s on 4G |
| ♿ Accessibility | WCAG 2.2 AA · zero serious axe issues · every colour pair contrast-checked |
| 🔄 Freshness | New Meetup events live within 6 hours |
| 🧯 Resilience | Site stays up if Supabase or Meetup is down (serves the last good pages) |
| 💸 Cost | ₹0 a month on free tiers |

## 🔐 Security

- **Threat-modelled** with STRIDE across every trust boundary: visitors, the Meetup feed, CI secrets, maintainers and dependencies.
- **OWASP ASVS Level 2** controls mapped to Release 1.
- **Row Level Security** on every table; the public is read-only.
- **Untrusted input** from the feed is validated, size-limited and sanitised before rendering.
- **Secrets** live only in GitHub, Cloudflare and Supabase secret stores.
- Strict **Content Security Policy**, HSTS and modern headers.

Found a vulnerability? Please follow our [security policy](SECURITY.md) and **don't open a public issue**.

## 🧪 How we build

Every change climbs the same ladder. No stage is skipped.

```mermaid
flowchart LR
  A["Unit tests<br/>lint · types"] --> B["Integration<br/>sync · RLS · routes"] --> C["E2E + visual<br/>Playwright"] --> D["Accessibility<br/>axe · design QA"] --> E["Security scan<br/>CodeQL · secrets · headers"] --> F["Architecture<br/>review"] --> G["🚀 Release"]
```

<details>
<summary><b>Engineering conventions</b></summary>

- **TypeScript strict**, no untyped `any`.
- **Server components by default**; client components only for interactivity.
- **Design tokens only**: no hard-coded colours in components.
- **Conventional Commits**: `feat:`, `fix:`, `docs:`, `test:`, `chore:`.
- **Small pull requests** with tests and screenshots; nothing reaches `main` without review.
- **New runtime dependencies** need an architecture approval and an OSI-approved licence.

</details>

## 🧭 Team and governance

Built with a structured team of AI engineering agents under human leadership. **Devanshu, the Product Owner, has the final say and is the only one who pushes code or merges to `main`.**

```mermaid
flowchart TD
  PO["👤 Product Owner<br/>Devanshu"] --> CEO["CEO agent<br/>product direction"]
  CEO --> CTO["CTO agent<br/>architecture and security sign-off"]
  CTO --> CA["Chief Architect<br/>final architecture approval"]
  CTO --> ORC["Program Orchestrator<br/>up to 5 squads"]
  CA --> TA["Team architects<br/>at every level"]
  CTO --> T["10 teams<br/>Frontend · Backend · Database · DevOps · UX<br/>QA · Security · Product · Community · Architecture"]
```

- **449 defined roles**: Director → HOD → Supervisor → Manager → Tech Lead → Senior → Mid → Junior, with an SME and an architect at every level.
- **Parallel squads** (max 5), each with frontend, backend, QA and design, on separate branches.
- **Every fact labelled**: Confirmed, Proposed, Assumed, Requires approval or Blocked.

## 🗺 Roadmap

- [x] **Phase 0 · Docs**: PRD, ADRs, architecture, security, design system, wireframes, content, team
- [ ] **Phase 1 · Foundations**: scaffold, CI with all gates, tokens, schema and RLS, preview deploys ([see the backlog](#-whats-done-so-far))
- [ ] **Phase 2 · Public pages**: Home, About, Events, Event detail, Code of Conduct, Privacy, 404
- [ ] **Phase 3 · Meetup sync**: iCal sync, cancellation rule, revalidation, alerts, past-events backfill
- [ ] **Phase 4 · Hardening**: performance, accessibility, headers and CSP, backups, runbooks
- [ ] **Phase 5 · Launch** 🚀
- [ ] **Later**: admin CMS · member profiles and dashboard · learning hub · quizzes · monthly challenges · gamification

## 📁 Repository structure

Every folder has its own README that explains what's inside.

```text
.
├── app/                      # pages and layout (Next.js App Router)          → app/README.md
│   ├── about/                # /about                                           → app/about/README.md
│   ├── challenges/           # /challenges                                      → app/challenges/README.md
│   ├── code-of-conduct/      # /code-of-conduct (renders CODE_OF_CONDUCT.md)    → app/code-of-conduct/README.md
│   ├── events/               # /events                                          → app/events/README.md
│   ├── globals.css           # imports the files in styles/
│   ├── styles/               # light and dark theme tokens, one CSS file per area
│   ├── layout.tsx            # header, footer, fonts, metadata
│   └── page.tsx              # home page
├── components/               # React building blocks                            → components/README.md
├── lib/                      # site data, KPI formatting and tests              → lib/README.md
├── public/                   # files served as-is                               → public/README.md
│   └── images/               # site photos and credits                          → public/images/README.md
├── assets/                   # brand source files                               → assets/README.md
│   └── brand/                # official logo, tokens, logo kit, README artwork  → assets/brand/README.md
├── CODE_OF_CONDUCT.md · CONTRIBUTING.md · SECURITY.md · LICENSE
├── package.json              # scripts: dev, build, start, test, typecheck
└── pull_request_template.md
```

Planning documents (`docs/`) and local working folders are kept out of git on purpose; see `.gitignore`.

<details>
<summary><b>Still to come in Phase 1</b></summary>

```text
scripts/sync/           # Meetup iCal sync job
supabase/migrations/    # SQL migrations and seed data
tests/                  # integration/, e2e/, visual/, fixtures/ical/
.github/workflows/      # ci, sync-events, backup, codeql
```

</details>

## 🚀 Getting started

You need **Node.js 22 or newer** (it runs the TypeScript tests directly).

```bash
git clone https://github.com/Er-Devanshu/awsug-india-aiml-web.git
cd awsug-india-aiml-web
npm install
npm run dev          # http://localhost:3000
```

| Command | What it does |
|---|---|
| `npm run dev` | Local development server with instant reload |
| `npm test` | Unit tests (`lib/*.test.ts`, Node's built-in test runner) |
| `npm run typecheck` | TypeScript check, no output files |
| `npm run build` | Production build of every page |
| `npm start` | Serve the production build |

> [!TIP]
> To update the KPI numbers, edit `stats` and `statsAsOf` in [`lib/site.ts`](lib/site.ts). The page rounds them for you (see [`lib/README.md`](lib/README.md)).

## 🎨 Brand

![navy-900](https://img.shields.io/badge/navy--900-0F1D36-0F1D36?style=for-the-badge) ![purple-500](https://img.shields.io/badge/purple--500-9050E8-9050E8?style=for-the-badge) ![purple-400](https://img.shields.io/badge/purple--400-B05EF8-B05EF8?style=for-the-badge) ![purple-300](https://img.shields.io/badge/purple--300-C99BFA-C99BFA?style=for-the-badge) ![slate-300](https://img.shields.io/badge/slate--300-B8C2D9-B8C2D9?style=for-the-badge)

**Website theme:** ![cream](https://img.shields.io/badge/cream-FBF6EF-FBF6EF?style=flat-square) ![charcoal](https://img.shields.io/badge/charcoal-14110F-14110F?style=flat-square) ![orange](https://img.shields.io/badge/orange-F27A1A-F27A1A?style=flat-square). The logo and social graphics keep the navy and purple above; the site's light theme is warm cream, charcoal and orange, and its dark theme uses the logo's navy and violet; the lamp in the header switches between them (see [`assets/brand/README.md`](assets/brand/README.md#two-palettes-on-purpose)).

Nine colourways plus a CSS-themeable SVG, favicon, app icons and a social preview image live in [`assets/brand/logo-kit/`](assets/brand/logo-kit/README.md). Colour tokens live in [`brand-tokens.md`](assets/brand/brand-tokens.md).

> [!CAUTION]
> The official AWS logo is **not** used anywhere until AWS gives written permission. See [`assets/brand/aws-official/`](assets/brand/aws-official/README.md).

## 🤝 Contributing

Code contributions open with Phase 1. Until then, the best way to help is to **join a session, give a talk, or volunteer** on [Meetup](https://www.meetup.com/awsaimlindia/).

Read the [contributing guide](CONTRIBUTING.md) and our [Code of Conduct](CODE_OF_CONDUCT.md), which adopts the [AWS Code of Conduct](https://aws.amazon.com/codeofconduct/).

## ❓ FAQ

<details>
<summary><b>Is this an official AWS website?</b></summary>

It's the official website of AWS User Group India AI/ML, which is run by the community and is part of the Global AWS User Group Community. It isn't an Amazon or AWS website. AWS and related marks are trademarks of Amazon.com, Inc. or its affiliates.
</details>

<details>
<summary><b>Why no AI features on an AI/ML community site?</b></summary>

The site's job is to inform and connect people, simply and safely. Keeping AI out of the product means no hidden data use, no profiling, and nothing to explain. The AI/ML happens in our sessions.
</details>

<details>
<summary><b>How do events get onto the site?</b></summary>

A GitHub Actions job reads the group's public Meetup calendar (iCal) feed every 6 hours. We never scrape Meetup pages or use private credentials.
</details>

<details>
<summary><b>Do I need an account?</b></summary>

No. Release 1 has no accounts. RSVPs happen on Meetup.
</details>

<details>
<summary><b>How much does it cost to run?</b></summary>

₹0 a month. Everything runs on free tiers of Cloudflare, Supabase and GitHub, with a clear upgrade path when the community needs more.
</details>

## 👥 Organisers and community

<table>
<tr>
<td align="center" width="220"><img src="assets/brand/readme/avatar-dt.svg" width="88" alt=""><br><b>Devanshu Tayal</b><br><sub>Community Leader</sub></td>
<td align="center" width="220"><img src="assets/brand/readme/avatar-pk.svg" width="88" alt=""><br><b>Priyanka Khatri</b><br><sub>Community Leader</sub></td>
</tr>
</table>

<div align="center">

**Join us on [Meetup](https://www.meetup.com/awsaimlindia/)** for upcoming sessions and announcements.<br>
<sub>Instagram and LinkedIn links coming soon.</sub>

</div>

## 📄 License

Released under the [MIT License](LICENSE).

---

<div align="center">

<img src="assets/brand/readme/footer.svg" alt="" width="100%">

**Made with 💜 by the AWS User Group India AI/ML community**

<sub>AWS User Group India AI/ML is a community-run group and is not operated by Amazon Web Services.<br>AWS and related marks are trademarks of Amazon.com, Inc. or its affiliates.</sub>

<p><a href="#top">↑ back to top</a></p>

</div>
