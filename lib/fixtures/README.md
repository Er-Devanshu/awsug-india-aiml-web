<!-- doc {"title":"Test fixtures","tagline":"Saved Meetup pages, so tests run without going online","section":"Data","badges":[["files","3"],["used by","npm test"]],"links":[["Site data","../README.md"],["Contributing","../../CONTRIBUTING.md"]]} -->
<!-- header: written by scripts/docs.mjs -->
<a id="top"></a>

<div align="center">

<img src="../../assets/brand/readme/banners/lib--fixtures--readme.svg" alt="Test fixtures. Saved Meetup pages, so tests run without going online" width="100%">

![files: 3](https://img.shields.io/badge/files-3-9050E8?style=for-the-badge)
![used by: npm test](https://img.shields.io/badge/used%20by-npm%20test-B05EF8?style=for-the-badge)

<sub>[Project README](../../README.md) › [lib](../README.md) › Test fixtures</sub>

[**Site data**](../README.md) · [**Contributing**](../../CONTRIBUTING.md)

</div>

---

<!-- /header -->

> Small saved copies of the Meetup feed and pages. The tests read these, so they give the same result every time and never need the internet. The website itself does not use them.

## 📁 Files

| File | Copy of | Saved | Read by |
|---|---|---|---|
| [`meetup.ics`](meetup.ics) | The group's iCal feed, plus two made-up test events: one in person, one cancelled | 9 Dec 2026 | [`meetup.test.ts`](../meetup.test.ts), [`events.test.ts`](../events.test.ts) |
| [`meetup-group.html`](meetup-group.html) | The group page, cut down to the member count and rating | 11 Dec 2026 | [`meetup-page.test.ts`](../meetup-page.test.ts) |
| [`meetup-past.html`](meetup-past.html) | The Past events page, cut down to event and venue fields. 10 events, one cancelled | 11 Dec 2026 | [`meetup-page.test.ts`](../meetup-page.test.ts) |

> [!IMPORTANT]
> The workshop and the cancelled event in `meetup.ics` are examples, not real sessions. Never copy them to the site.

## 🧰 When to update them

Update a fixture when Meetup changes how its feed or pages are built and the live site starts showing the fallback values.

1. Save the new page or feed.
2. Cut it down to the fields the parser reads. Remove all member data.
3. In `meetup.ics`, keep the two test events.
4. Change the expected values in the tests, fix the parser, and run `npm test`.

New members or events are not a reason to update. The tests check how a page is read, not today's numbers.

<!-- footer: written by scripts/docs.mjs -->
---

<div align="center">

<img src="../../assets/brand/readme/footer.svg" alt="" width="100%">

**Made with 💜 by the AWS User Group India AI/ML community**

<sub><a href="#top">↑ back to top</a> · <a href="../../README.md">Project README</a></sub>

</div>
