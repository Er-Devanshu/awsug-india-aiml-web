<!-- doc {"title":"Contact page parts","tagline":"The FAQ text, its jump chips and the copy-email button","section":"Components","badges":[["files","3"],["used by","/contact"]],"links":[["Contact page","../../app/contact/README.md"],["All components","../README.md"]]} -->
<!-- header: written by scripts/docs.mjs -->
<a id="top"></a>

<div align="center">

<img src="../../assets/brand/readme/banners/components--contact--readme.svg" alt="Contact page parts. The FAQ text, its jump chips and the copy-email button" width="100%">

![files: 3](https://img.shields.io/badge/files-3-9050E8?style=for-the-badge)
![used by: /contact](https://img.shields.io/badge/used%20by-%2Fcontact-B05EF8?style=for-the-badge)

<sub>[Project README](../../README.md) › [components](../README.md) › Contact page parts</sub>

[**Contact page**](../../app/contact/README.md) · [**All components**](../README.md)

</div>

---

<!-- /header -->

> Small parts used only by the [Contact page](../../app/contact/README.md).

## 📁 Files

| File | Type | What it does |
|---|---|---|
| [`topics.ts`](topics.ts) | data | `FAQ_GROUPS` (the three groups, in order) and `FAQ` (15 questions, each naming its group). Answers are lists of text and links. `faqText()` and `FAQ_PLAIN` give the plain text for the FAQ structured data |
| [`FaqJump.tsx`](FaqJump.tsx) | client | The jump chips, one per group with its question count. Plain anchor links; the chip of the group in view is marked `aria-current` |
| [`CopyEmail.tsx`](CopyEmail.tsx) | client | A button that copies the contact email and says "Copied" for two seconds. It appears only when `contactEmail` is set in [`lib/site.ts`](../../lib/site.ts) |

## 🧰 Editing the FAQ

Change the text in `topics.ts`. Questions show group by group, in the order of `FAQ_GROUPS`, and within a group in the order they appear in `FAQ`. To add a group, add it to `FAQ_GROUPS`; its heading and jump chip appear on their own.

An answer is a list of pieces: plain text, or a link written as `{ text, href }` (add `external: true` for a link that opens in a new tab). `CHANNELS` is the "in a message on Meetup, LinkedIn or Instagram" phrase, built from [`lib/site.ts`](../../lib/site.ts). Once `contactEmail` is set there, it starts with "by email (address) or".

> [!IMPORTANT]
> The page and the FAQ structured data both come from the same pieces, so they always say the same thing. [`lib/faq.test.ts`](../../lib/faq.test.ts) checks this, and that no answer says "coming soon" or "volunteer".

The copy is the owner's (25 Dec 2026).

<!-- footer: written by scripts/docs.mjs -->
---

<div align="center">

<img src="../../assets/brand/readme/footer.svg" alt="" width="100%">

**Made with 💜 by the AWS User Group India AI/ML community**

<sub><a href="#top">↑ back to top</a> · <a href="../../README.md">Project README</a></sub>

</div>
