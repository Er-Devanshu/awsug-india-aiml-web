<!-- doc {"title":"Contributing","tagline":"How to take part, and what every change must meet","section":"Community","badges":[["sessions","open to all"],["code","small pull requests"],["node","22+","16A34A"]],"links":[["Code of Conduct","CODE_OF_CONDUCT.md"],["Security policy","SECURITY.md"],["Components","components/README.md"]]} -->
<!-- header: written by scripts/docs.mjs -->
<a id="top"></a>

<div align="center">

<img src="assets/brand/readme/banners/contributing.svg" alt="Contributing. How to take part, and what every change must meet" width="100%">

![sessions: open to all](https://img.shields.io/badge/sessions-open%20to%20all-9050E8?style=for-the-badge)
![code: small pull requests](https://img.shields.io/badge/code-small%20pull%20requests-B05EF8?style=for-the-badge)
![node: 22+](https://img.shields.io/badge/node-22%2B-16A34A?style=for-the-badge)

<sub>[Project README](README.md) › Contributing</sub>

[**Code of Conduct**](CODE_OF_CONDUCT.md) · [**Security policy**](SECURITY.md) · [**Components**](components/README.md)

</div>

<details>
<summary><b>📑 Table of contents</b></summary>

- [Ground rules](#-ground-rules)
- [Ways to contribute](#-ways-to-contribute)
- [Workflow](#-workflow)
- [Checks before you open a pull request](#-checks-before-you-open-a-pull-request)
- [Coding conventions](#-coding-conventions)
- [Design and content](#-design-and-content)
- [Documentation](#-documentation)
- [Getting help](#-getting-help)

</details>

---

<!-- /header -->

> Thank you for helping build the home of India's AI/ML builders on AWS. This guide explains how to take part and what every change must meet.

> [!NOTE]
> The best ways to help today are to [join a session, give a talk or volunteer on Meetup](https://www.meetup.com/awsaimlindia/), and to open an issue with ideas or feedback. The site is built but not online yet.

## 🧭 Ground rules

- Follow our [Code of Conduct](CODE_OF_CONDUCT.md) everywhere: issues, pull requests, chats and events.
- **No AI features in the product.** Proposals that add LLM calls, chatbots, AI recommendations or profiling are closed.
- **Never commit secrets.** Keys belong in the hosting provider's secret store.
- **Be gentle with Meetup.** The site reads only the group's own public pages, the event feed and Past page every 10 minutes, the rest hourly, with a pause if Meetup asks us to slow down (`lib/refresh.ts`). Don't add more requests or use anyone's login.
- **Never invent facts.** Numbers, events, people and quotes must be real, or clearly labelled as samples.
- Security problems go through the [security policy](SECURITY.md), never a public issue.

<p align="right"><a href="#top">↑ back to top</a></p>

## 🤝 Ways to contribute

| You want to | Do this |
|---|---|
| Report a bug | Open an issue with steps to reproduce, expected and actual behaviour, and a screenshot |
| Suggest a feature | Open an issue describing the problem first, then your idea |
| Fix something | Comment on the issue so others know you're on it |
| Improve copy or accessibility | Open a small pull request; these are always welcome |
| Speak or volunteer | Message the Community Leaders on [Meetup](https://www.meetup.com/awsaimlindia/) |

<p align="right"><a href="#top">↑ back to top</a></p>

## 🚀 Workflow

```mermaid
flowchart LR
  I["Issue"] --> B["Branch from main"] --> T["Tests first"] --> C["Small commits"] --> P["Pull request"] --> Q["Checks pass"] --> R["Review"] --> M["Maintainer merges"]
```

1. **Set up** with the steps in the [project README](README.md#-getting-started).
2. **Branch** from `main`: `feat/<short-name>`, `fix/<short-name>` or `docs/<short-name>`.
3. **Write tests first** for anything in `lib/`, then the change. Keep pull requests to one thing.
4. **Commit** with [Conventional Commits](https://www.conventionalcommits.org/): `feat:`, `fix:`, `docs:`, `test:`, `refactor:`, `chore:`.
5. **Open a pull request** using the template. For any visible change, add screenshots at phone (390 px) and desktop (1280 px) width, in light and dark.

<p align="right"><a href="#top">↑ back to top</a></p>

## 🧪 Checks before you open a pull request

| Check | Command | Must be |
|---|---|---|
| Types and unused code | `npm run typecheck` | No errors |
| Unit tests | `npm test` | All pass |
| Production build | `npm run build` | Finishes cleanly |
| Documentation | `npm run docs`, then `npm run docs:check` | No broken links |
| Both themes | Click the bulb in the header | Readable in light and dark |
| Reduced motion | Turn it on in your system settings | Nothing moves, nothing is hidden |

You run these by hand for now. Automatic checks on every pull request, browser tests and accessibility scans are on the [list of what's next](README.md#-whats-next).

<p align="right"><a href="#top">↑ back to top</a></p>

## 🧱 Coding conventions

- **TypeScript strict**, with no untyped `any`.
- **Server components by default.** Use client components only for interaction.
- **Data lives in [`lib/`](lib/README.md).** Don't type numbers, links or names into a component.
- **Colours come from the tokens** in [`app/styles/base.css`](app/styles/base.css). A rule whose colours change at night is followed by its `:where([data-theme="dark"])` twin: change both.
- **Accessible by default:** semantic HTML, visible focus, labels on every control, alt text on every photo.
- **Ask before adding a package.** The site runs on three, and a new one needs an open-source licence and a maintainer's yes.

<p align="right"><a href="#top">↑ back to top</a></p>

## 🎨 Design and content

- Use the colours in the [brand tokens](assets/brand/brand-tokens.md) and the logos in the [logo kit](assets/brand/logo-kit/README.md).
- Write in plain English, in short sentences. Show times in IST.
- Credit every photo in the [image credits](public/images/CREDITS.md) in the same change.
- Don't use the official AWS logo. We don't have permission yet.

<p align="right"><a href="#top">↑ back to top</a></p>

## 📝 Documentation

Every folder has a README on one template. Write only the text between the header and footer blocks; `npm run docs` builds the banner, the table of contents and the footer. [`scripts/README.md`](scripts/README.md) explains how.

<p align="right"><a href="#top">↑ back to top</a></p>

## 💬 Getting help

Ask in your issue or pull request, or message the Community Leaders on [Meetup](https://www.meetup.com/awsaimlindia/).

<!-- footer: written by scripts/docs.mjs -->
---

<div align="center">

<img src="assets/brand/readme/footer.svg" alt="" width="100%">

**Made with 💜 by the AWS User Group India AI/ML community**

<sub><a href="#top">↑ back to top</a> · <a href="README.md">Project README</a></sub>

</div>
