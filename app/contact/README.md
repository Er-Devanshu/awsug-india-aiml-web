<!-- doc {"title":"Contact page","tagline":"Four ways to reach us, a skyline that follows the theme, and an FAQ","section":"Pages","badges":[["route","/contact"],["status","live locally","16A34A"],["email","waiting for an address"]],"links":[["Contact parts","../../components/contact/README.md"],["Site data","../../lib/README.md"],["Photo credits","../../public/images/CREDITS.md"]]} -->
<!-- header: written by scripts/docs.mjs -->
<a id="top"></a>

<div align="center">

<img src="../../assets/brand/readme/banners/app--contact--readme.svg" alt="Contact page. Four ways to reach us, a skyline that follows the theme, and an FAQ" width="100%">

![route: /contact](https://img.shields.io/badge/route-%2Fcontact-9050E8?style=for-the-badge)
![status: live locally](https://img.shields.io/badge/status-live%20locally-16A34A?style=for-the-badge)
![email: waiting for an address](https://img.shields.io/badge/email-waiting%20for%20an%20address-0F1D36?style=for-the-badge)

<sub>[Project README](../../README.md) › [app](../README.md) › Contact page</sub>

[**Contact parts**](../../components/contact/README.md) · [**Site data**](../../lib/README.md) · [**Photo credits**](../../public/images/CREDITS.md)

</div>

<details>
<summary><b>📑 Table of contents</b></summary>

- [What's on the page](#-whats-on-the-page)
- [Turning on the email](#-turning-on-the-email)
- [Done](#-done)
- [What's next](#-whats-next)

</details>

---

<!-- /header -->

> `/contact` says "Let's talk." and puts four buttons in one place: Meetup, Instagram, LinkedIn and Email. There is no form, and the site collects nothing (Product Owner, 11 Dec 2026).

## 🗺 What's on the page

| Part | What it does |
|---|---|
| **Intro** | Title, one paragraph and [`SocialButtons`](../../components/SocialButtons.tsx) with `email`. Each button fills with its network's own colour on hover |
| **Skyline** | `contact-skyline.webp` by day, `contact-skyline-night.webp` in the dark theme. It fades into the page, with a soft light moving over the water |
| **Chat card** | Three things people write to us about, arriving one by one, then "Message us on Meetup, Instagram or LinkedIn." A picture of a chat, not a real one. The lines are in `ASKS` in [`page.tsx`](page.tsx) |
| **FAQ** | 15 questions in three groups from [`topics.ts`](../../components/contact/topics.ts). On wide screens a sticky side holds the title, one line, jump chips ([`FaqJump`](../../components/contact/FaqJump.tsx)) and a "Didn’t find it?" Meetup link; the questions are raised cards. An open card gets an accent bar, and its plus turns into a minus (nothing rotates). Opening slides smoothly where the browser supports it and holds still under reduced motion. Below 1024px it is one column, the chips wrap and the Meetup link moves under the questions. The first question is open |

Below 1024px the image and chat card sit under the text. The footer leaves out its social icons on this page. Styles are in [`contact.css`](../styles/contact.css).

Only the image for the current theme is shown and downloaded. The other one loads when the visitor switches the lamp.

<p align="right"><a href="#top">↑ back to top</a></p>

## 🧰 Turning on the email

Set `contactEmail` in [`lib/site.ts`](../../lib/site.ts). Then:

- the Email button becomes a real link. Until then it shows "soon";
- the address appears under the buttons with a "Copy email" button ([`CopyEmail`](../../components/contact/CopyEmail.tsx)).

> [!NOTE]
> The Meetup, LinkedIn and Instagram hover colours are the one place blue and purple appear in the light theme. The Product Owner asked for them.

<p align="right"><a href="#top">↑ back to top</a></p>

## ✅ Done

Page, day and night images, buttons and FAQ, in both themes.

<p align="right"><a href="#top">↑ back to top</a></p>

## 🔜 What's next

The group contact email.

<!-- footer: written by scripts/docs.mjs -->
---

<div align="center">

<img src="../../assets/brand/readme/footer.svg" alt="" width="100%">

**Made with 💜 by the AWS User Group India AI/ML community**

<sub><a href="#top">↑ back to top</a> · <a href="../../README.md">Project README</a></sub>

</div>
