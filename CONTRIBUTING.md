<!-- banner -->
<!-- title: Contributing to AWS User Group India AI/ML -->
<a id="contributing-to-aws-user-group-india-aiml"></a>

<p align="center"><img src="assets/brand/readme/banners/contributing.svg" alt="Contributing to AWS User Group India AI/ML" width="100%"></p>

Thank you for helping build the home of India's AI/ML builders on AWS. This guide explains how to take part and what every change must meet.

> [!NOTE]
> **Code contributions open with Phase 1.** Until then, the best ways to help are to [join a session, give a talk or volunteer on Meetup](https://www.meetup.com/awsaimlindia/), and to open an issue with ideas or feedback.

## Contents
- [Ground rules](#ground-rules)
- [Ways to contribute](#ways-to-contribute)
- [Workflow](#workflow)
- [Quality gates](#quality-gates)
- [Coding conventions](#coding-conventions)
- [Design and content](#design-and-content)
- [Getting help](#getting-help)

## Ground rules

- Follow our [Code of Conduct](CODE_OF_CONDUCT.md) everywhere: issues, pull requests, chats and events.
- **No AI features in the product.** Proposals that add LLM calls, chatbots, AI recommendations or profiling are closed.
- **Never commit secrets.** Keys live only in GitHub, Cloudflare and Supabase secret stores.
- **Never scrape Meetup.** Events come only from the group's public iCal feed.
- Security problems go through the [security policy](SECURITY.md), never a public issue.

## Ways to contribute

| You want to | Do this |
|---|---|
| Report a bug | Open an issue with steps to reproduce, expected and actual behaviour, and a screenshot |
| Suggest a feature | Open an issue describing the problem first, then your idea |
| Fix something | Pick an issue labelled `good first issue` or `help wanted` and comment that you're on it |
| Improve copy or accessibility | Open a small pull request; these are always welcome |
| Speak or volunteer | Message the organisers on [Meetup](https://www.meetup.com/awsaimlindia/) |

## Workflow

```mermaid
flowchart LR
  I["Issue"] --> B["Branch from main"] --> T["Tests first"] --> C["Small commits"] --> P["Pull request"] --> Q["All gates green"] --> R["Review"] --> M["Maintainer merges"]
```

1. **Branch** from `main`: `feat/<short-name>`, `fix/<short-name>` or `docs/<short-name>`.
2. **Write tests first**, then the change. Keep pull requests small and focused on one thing.
3. **Commit** with [Conventional Commits](https://www.conventionalcommits.org/): `feat:`, `fix:`, `docs:`, `test:`, `refactor:`, `chore:`.
4. **Open a pull request** using the template. Add phone (390 px) and desktop (1280 px) screenshots for any UI change.
5. **Pass every gate.** A maintainer reviews, and only maintainers merge to `main`.

## Quality gates

| Gate | Requirement |
|---|---|
| Lint and types | ESLint, Prettier and TypeScript strict with zero errors |
| Unit and integration | Vitest all green, with 90% line coverage on `lib/` |
| End-to-end and visual | Playwright all green, with no unapproved visual differences |
| Accessibility | axe reports zero serious or critical issues; WCAG 2.2 AA |
| Performance | Lighthouse performance of 90 or more on mobile |
| Security | CodeQL, dependency and secret scans with no high or critical findings |

## Coding conventions

- **TypeScript strict**, with no untyped `any`.
- **Server components by default**; use client components only for interactivity.
- **Design tokens only**: no hard-coded colours, sizes or fonts in components.
- **Server-only data access**: database code never reaches the browser bundle.
- **New runtime dependencies** need an architecture approval and an OSI-approved licence.
- **Accessible by default**: semantic HTML, visible focus, labels on every control, alt text on every image.

## Design and content

- Use the colours in [`brand-tokens.md`](assets/brand/brand-tokens.md) and the logos in [`logo-kit/`](assets/brand/logo-kit/README.md).
- Write in plain English, in short sentences. Show times in IST.
- Don't use the official AWS logo. We don't have permission yet.

## Getting help

Ask in your issue or pull request, or message the organisers on [Meetup](https://www.meetup.com/awsaimlindia/). Thank you for building with us. 💜

<p align="center"><img src="assets/brand/readme/footer.svg" alt="" width="100%"></p>
