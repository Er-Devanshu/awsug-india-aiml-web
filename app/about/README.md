# app/about/ · About page

> `/about`: who the community is. A short placeholder until the full About page (story, mission, organisers) is written.

[← Back to app/](../README.md)

| File | Purpose |
|---|---|
| [`page.tsx`](page.tsx) | Renders `PageIntro` with the member count from Meetup (`formatKpi`, e.g. "3K+") and a "Full page coming soon" label |

**Data:** member count comes from `site.stats` in [`lib/site.ts`](../../lib/site.ts), so it updates with the home page numbers.

**Next:** story, mission, vision, values, organisers and ways to get involved (Release 1 "About us" feature in the [project README](../../README.md#-release-1-features)).
