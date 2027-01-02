<!-- doc {"title":"Security policy","tagline":"How to report a problem, and how the site stays safe","section":"Community","badges":[["report","privately"],["first reply","within 3 days"],["data collected","members only","16A34A"]],"links":[["Contributing","CONTRIBUTING.md"],["Code of Conduct","CODE_OF_CONDUCT.md"]]} -->
<!-- header: written by scripts/docs.mjs -->
<a id="top"></a>

<div align="center">

<img src="assets/brand/readme/banners/security.svg" alt="Security policy. How to report a problem, and how the site stays safe" width="100%">

![report: privately](https://img.shields.io/badge/report-privately-9050E8?style=for-the-badge)
![first reply: within 3 days](https://img.shields.io/badge/first%20reply-within%203%20days-B05EF8?style=for-the-badge)
![data collected: members only](https://img.shields.io/badge/data%20collected-members%20only-16A34A?style=for-the-badge)

<sub>[Project README](README.md) › Security policy</sub>

[**Contributing**](CONTRIBUTING.md) · [**Code of Conduct**](CODE_OF_CONDUCT.md)

</div>

<details>
<summary><b>📑 Table of contents</b></summary>

- [Supported versions](#-supported-versions)
- [Reporting a vulnerability](#-reporting-a-vulnerability)
- [Scope](#-scope)
- [How the site is protected today](#-how-the-site-is-protected-today)
- [What's next](#-whats-next)

</details>

---

<!-- /header -->

> We take the security of the community's website and members seriously. Thank you for helping keep it safe.

## ✅ Supported versions

| Version | Supported |
|---|:-:|
| The latest `main`, and the public website once it's online | ✅ |
| Older builds, forks and previews | ❌ |

<p align="right"><a href="#top">↑ back to top</a></p>

## 📮 Reporting a vulnerability

> [!IMPORTANT]
> Please **don't** open a public issue, discussion or pull request for a security problem.

1. Message the Community Leaders privately through [Meetup](https://www.meetup.com/awsaimlindia/), or use GitHub's **Report a vulnerability** button under the Security tab once private reporting is turned on.
2. Tell us what you found, where it is, how to reproduce it, and the impact you expect.
3. Give us reasonable time to fix it before you share it publicly.

| What we do | When |
|---|---|
| Acknowledge your report | Within **3 days** |
| Share a first assessment | Within **7 days** |
| Credit you in the release notes | If you'd like |

<p align="right"><a href="#top">↑ back to top</a></p>

## 🎯 Scope

**In scope:** this repository, the public website and the way it is built.

**Out of scope:** Meetup, Vercel and GitHub themselves (please report to them), social engineering, physical attacks, and denial-of-service testing.

<p align="right"><a href="#top">↑ back to top</a></p>

## 🔐 How the site is protected today

| Area | How |
|---|---|
| Personal data | Visitors: none, and no tracking; the chosen theme is saved in their own browser. Members who sign in: the details listed in the [Privacy notice](app/privacy/page.tsx), kept in Supabase |
| Sign-in | Google, LinkedIn, GitHub or a one-time email code, so the site never sees a password. Team areas also need an authenticator code every 12 hours |
| Data from Meetup | Read from the group's public pages only, and shown as plain text, never as HTML |
| Secrets | The site needs none today; `.env` files are ignored by git |
| Dependencies | Three runtime packages, pinned by a lockfile |
| Security headers | No framing by other sites, no content-type guessing, short referrers, no camera, microphone or location, HTTPS only, and a Content Security Policy that allows scripts only from this site (inline scripts are still allowed) ([`next.config.ts`](next.config.ts)) |
| Links to other sites | Open with `rel="noopener"` |

<p align="right"><a href="#top">↑ back to top</a></p>

## 🔜 What's next

| Control | When |
|---|---|
| A stricter Content Security Policy without inline scripts | Later |
| Automatic dependency, code and secret scanning | With the first automatic checks |
| Branch protection and two-factor sign-in for every maintainer | Before launch |
| Row-level access rules on every table | When login and the database arrive |

<!-- footer: written by scripts/docs.mjs -->
---

<div align="center">

<img src="assets/brand/readme/footer.svg" alt="" width="100%">

**Made with 💜 by the AWS User Group India AI/ML community**

<sub><a href="#top">↑ back to top</a> · <a href="README.md">Project README</a></sub>

</div>
