# app/contact/ · Contact page

> `/contact`: "Let's talk." Rebuilt 11 Dec 2026 to Devanshu's notes: no form, four contact buttons together, FAQ, his Golden Indian Skyline image.

[← Back to app/](../README.md)

| File | Purpose |
|---|---|
| [`page.tsx`](page.tsx) | A full-width sunset skyline (`contact-skyline.jpg`, supplied by Devanshu) with a slow zoom (off under reduced motion). Over the sky: "Let's talk.", one paragraph and four buttons together ([`SocialButtons`](../../components/SocialButtons.tsx) with `email`): Meetup, Instagram, LinkedIn, Email, each filling with its own colour on hover. The FAQ sits on a cream panel that rises over the water. The footer leaves out its social icons on this page |

**No form** (Devanshu, 11 Dec 2026): people email us directly. Nothing is collected on the site.

**FAQ** lives in [`components/contact/topics.ts`](../../components/contact/topics.ts). Facts were checked against Meetup on 11 Dec 2026 (no fees; two in-person sessions, Ahmedabad 110 seats and Gandhinagar 180; the rest online). Re-check them when that changes.

**To add the email:** set `contactEmail` in [`lib/site.ts`](../../lib/site.ts). The Email button becomes a link (it shows "soon" until then), and the address appears under the buttons with a Copy button.

**Brand colours:** the social hover colours (Meetup red, LinkedIn blue, Instagram gradient) are the one place blue and purple appear, by Devanshu's request.
