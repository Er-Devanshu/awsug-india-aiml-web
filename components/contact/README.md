<!-- doc {"title":"Contact page parts","tagline":"The FAQ text and the copy-email button","section":"Components","badges":[["files","2"],["used by","/contact"]],"links":[["Contact page","../../app/contact/README.md"],["All components","../README.md"]]} -->
<!-- header: written by scripts/docs.mjs -->
<a id="top"></a>

<div align="center">

<img src="../../assets/brand/readme/banners/components--contact--readme.svg" alt="Contact page parts. The FAQ text and the copy-email button" width="100%">

![files: 2](https://img.shields.io/badge/files-2-9050E8?style=for-the-badge)
![used by: /contact](https://img.shields.io/badge/used%20by-%2Fcontact-B05EF8?style=for-the-badge)

<sub>[Project README](../../README.md) › [components](../README.md) › Contact page parts</sub>

[**Contact page**](../../app/contact/README.md) · [**All components**](../README.md)

</div>

---

<!-- /header -->

> Two small parts used only by the [Contact page](../../app/contact/README.md).

## 📁 Files

| File | Type | What it does |
|---|---|---|
| [`topics.ts`](topics.ts) | data | `FAQ`: the seven questions and answers on the page |
| [`CopyEmail.tsx`](CopyEmail.tsx) | client | A button that copies the contact email and says "Copied" for two seconds. It appears only when `contactEmail` is set in [`lib/site.ts`](../../lib/site.ts) |

## 🧰 Editing the FAQ

Change the text in `topics.ts`. The order there is the order on the page.

> [!IMPORTANT]
> Two answers contain links, so their text is written in [`page.tsx`](../../app/contact/page.tsx) and not taken from here: "How do I join?" and the question that starts with "What if". The page finds them by those words. If you reword either question, update the page too.

Some answers are facts that can change. They were checked against Meetup on 11 Dec 2026:

- No session has charged a fee so far.
- Two sessions were in person, in Ahmedabad (110 seats) and Gandhinagar (180 seats). The rest were online.

Check them again after a new in-person or paid session.

<!-- footer: written by scripts/docs.mjs -->
---

<div align="center">

<img src="../../assets/brand/readme/footer.svg" alt="" width="100%">

**Made with 💜 by the AWS User Group India AI/ML community**

<sub><a href="#top">↑ back to top</a> · <a href="../../README.md">Project README</a></sub>

</div>
