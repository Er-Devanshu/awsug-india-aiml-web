<!-- doc {"title":"Code of Conduct page","tagline":"How the site turns CODE_OF_CONDUCT.md into a page","section":"Pages","badges":[["route","/code-of-conduct"],["source","CODE_OF_CONDUCT.md"],["status","live locally","16A34A"]],"links":[["The rules","../../CODE_OF_CONDUCT.md"],["All pages","../README.md"],["Styles","../styles/README.md"]]} -->
<!-- header: written by scripts/docs.mjs -->
<a id="top"></a>

<div align="center">

<img src="../../assets/brand/readme/banners/app--code-of-conduct--readme.svg" alt="Code of Conduct page. How the site turns CODE_OF_CONDUCT.md into a page" width="100%">

![route: /code-of-conduct](https://img.shields.io/badge/route-%2Fcode--of--conduct-9050E8?style=for-the-badge)
![source: CODE_OF_CONDUCT.md](https://img.shields.io/badge/source-CODE__OF__CONDUCT.md-B05EF8?style=for-the-badge)
![status: live locally](https://img.shields.io/badge/status-live%20locally-16A34A?style=for-the-badge)

<sub>[Project README](../../README.md) › [app](../README.md) › Code of Conduct page</sub>

[**The rules**](../../CODE_OF_CONDUCT.md) · [**All pages**](../README.md) · [**Styles**](../styles/README.md)

</div>

<details>
<summary><b>📑 Table of contents</b></summary>

- [How it works](#-how-it-works)
- [Done](#-done)
- [What's next](#-whats-next)

</details>

---

<!-- /header -->

> `/code-of-conduct` shows the community rules straight from the repository file, so the site and GitHub never disagree. Edit the rules in [`CODE_OF_CONDUCT.md`](../../CODE_OF_CONDUCT.md), not here.

## 🧱 How it works

[`page.tsx`](page.tsx) reads the file at build time. It takes the line that starts with `> Version`, and every section from `## Our pledge` up to `## Sources`.

| Part of the page | What it shows |
|---|---|
| **Top** | Title, intro and chips for version, date and status |
| **Help card** | "Something wrong right now?": call 112 in an emergency, message us on Meetup, or jump to all ways to report |
| **Contents** | Numbered links that stay in view on the left. They become chips below 1024px |
| **Sections** | Each section has its own look, picked by its heading |

| Heading | Look |
|---|---|
| Our pledge | Large text |
| What we expect | Cards with a tick |
| What's not allowed | A dark panel |
| Online events | Callouts |
| Reporting a problem | Cards, with the emergency line highlighted |
| What happens next | A ruled paragraph |
| Anything else | Plain text and lists |

Styles are the `.cc-*` classes in [`conduct.css`](../styles/conduct.css).

> [!IMPORTANT]
> Keep the headings in `CODE_OF_CONDUCT.md` as plain text, with no emoji. The page looks for the exact words `## Our pledge` and `## Sources`, and a renamed heading loses its special look.
>
> The page understands paragraphs, `-` lists, bold text, links and email addresses. Any other Markdown or HTML between those two headings is read as ordinary text.

## ✅ Done

The page, in both themes. The rules themselves are version 1.0, status **Proposed**, awaiting the organisers' approval.

## 🔜 What's next

A group contact email, so people can report a problem by email too.

<!-- footer: written by scripts/docs.mjs -->
---

<div align="center">

<img src="../../assets/brand/readme/footer.svg" alt="" width="100%">

**Made with 💜 by the AWS User Group India AI/ML community**

<sub><a href="#top">↑ back to top</a> · <a href="../../README.md">Project README</a></sub>

</div>
