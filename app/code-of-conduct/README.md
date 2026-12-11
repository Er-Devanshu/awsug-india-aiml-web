# app/code-of-conduct/ · Code of Conduct page

> `/code-of-conduct`: the community rules, shown on the site straight from the repository file.

[← Back to app/](../README.md)

| File | Purpose |
|---|---|
| [`page.tsx`](page.tsx) | Reads [`CODE_OF_CONDUCT.md`](../../CODE_OF_CONDUCT.md) at build time: the version line, then every section from "Our pledge" up to "Sources". Top: title, intro, version/updated/status chips, and a dark "Something wrong right now?" card (112, Meetup, link to reporting). Below: sticky numbered contents on the left (chips on tablet and phone) and the sections, each with its own look: pledge as large text, "What we expect" as check cards, "What's not allowed" as a dark panel, "Online events" as callouts, "Reporting a problem" as cards with the emergency line in orange, "What happens next" as a ruled paragraph |

**Edit the rules in `CODE_OF_CONDUCT.md`, not here.** The page picks the look per section by its heading; a new or renamed heading falls back to plain text. Styles: `.cc-*` in `app/globals.css` (redesigned 11 Dec 2026).
