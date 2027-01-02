# Events page components (`events-v2/`)

The `/events` page ([`app/events/page.tsx`](../../app/events/page.tsx)), brought over from the redesigned site on 25 Dec 2026. Only that page imports these files. Styles: [`app/styles/events-v2.css`](../../app/styles/events-v2.css), all scoped to the page root `.evx2`. Helpers: [`lib/events-v2.ts`](../../lib/events-v2.ts). Data comes from the site's own `lib/` (Meetup feed, Past page, `coverFor`, `goingFor`), refreshed every 10 minutes.

| File | Type | What it does |
|---|---|---|
| [`NextFeature.tsx`](NextFeature.tsx) | client | Shows the first upcoming session that has not ended (checked every minute), else the nothing-scheduled block |
| [`NextUpCard.tsx`](NextUpCard.tsx) | server | The next session as a ticket: banner, "Next up!" note, facts, summary, countdown, RSVP and "Add to calendar". `speakerFrom` reads a "Speaker:" line |
| [`Countdown.tsx`](Countdown.tsx) | client | Days / hrs / min / sec tiles, ticking every second; "Happening now", then "This session has ended" |
| [`NoUpcoming.tsx`](NoUpcoming.tsx) | server | Nothing scheduled (or the feed did not load): a ticket emblem, a note, "Follow the group on Meetup" |
| [`EventsBrowser.tsx`](EventsBrowser.tsx) | client | "All sessions": Upcoming / Past / All tabs, search, Format control, Clear, the card list |
| [`EventRow.tsx`](EventRow.tsx) | server | One session card. No "going" count on upcoming sessions |
| [`HeroDeck.tsx`](HeroDeck.tsx), [`DeckRotate.tsx`](DeckRotate.tsx) | server, client | Banners of upcoming and held sessions in a stack that keeps changing (waits on hover; still under reduced motion) |
| [`FormatEmblem.tsx`](FormatEmblem.tsx) | server | Hexagon emblem on each "What to expect" photo (the section itself is in `page.tsx`: stock photos from `public/images/v3/`, never captioned as ours) |
| [`EventCover.tsx`](EventCover.tsx) | server | 16:9 banner, or a branded cover |
| [`AddToCalendar.tsx`](AddToCalendar.tsx) | client | Downloads the session as an .ics file |
| [`PhaseSwitch.tsx`](PhaseSwitch.tsx), [`useNow.ts`](useNow.ts) | client | Before / during / after a session, worked out in the browser |
| [`Button.tsx`](Button.tsx), [`cx.ts`](cx.ts) | shared | The redesign's button (`.ui-btn`) |
| [`InView.tsx`](InView.tsx) | shared | In-view switch (adds `.is-in` once on screen): the "What to expect" reveal |
| [`art.tsx`](art.tsx) | server | `BrushSwash` (behind the title) and `QuestTicket` (nothing scheduled) |
| [`fonts.ts`](fonts.ts) | shared | Bricolage Grotesque, JetBrains Mono and Caveat, loaded only on `/events` |

Rules: keep every class unique to this page and every token on `.evx2` (light) and `:where([data-theme="dark"]) .evx2` (dark), so nothing reaches other pages. Links must point to routes that exist.
