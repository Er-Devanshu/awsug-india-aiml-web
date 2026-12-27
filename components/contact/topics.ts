import { site } from "../../lib/site.ts";

/**
 * Contact page FAQ. Final copy from the owner (25 Dec 2026), with curly apostrophes and light edits for the page.
 *
 * Each answer is a list of segments: plain strings, or links ({ text, href }). The page renders links as links; faqText()
 * joins the same segments into the plain text that goes into the FAQ structured data, so the two always match
 * (lib/faq.test.ts checks this).
 *
 * Groups come from FAQ_GROUPS, in that order; each question names its group. The page builds the group headings and
 * jump chips from this data, so a new group or question needs no JSX change.
 *
 * The channel phrases are built from lib/site.ts. Email always shows as linked words ("email us"), never the raw
 * address; every channel is a link.
 */
export type FaqLink = { text: string; href: string; external?: boolean };
export type FaqSegment = string | FaqLink;

export const FAQ_GROUPS = [
  { id: "joining", title: "Joining and attending" },
  { id: "taking-part", title: "Taking part" },
  { id: "help", title: "Getting help" },
] as const;

export type FaqGroupId = (typeof FAQ_GROUPS)[number]["id"];
export type FaqItem = { group: FaqGroupId; q: string; a: FaqSegment[] };

const social = (label: string): FaqLink => {
  const s = site.socials.find((x) => x.label === label);
  if (!s) throw new Error(`site.socials has no ${label}`);
  return { text: label, href: s.href, external: true };
};

/** "email us" as a link (the address itself is never shown); null when no address is set. */
const emailUs = (text = "email us"): FaqLink | null => (site.contactEmail ? { text, href: `mailto:${site.contactEmail}` } : null);
const meetup: FaqLink = { text: "Meetup", href: site.meetupUrl, external: true };

/* Channels follow Devanshu's answers (25 Dec 2026). With no address set, the email parts drop out. */
/** Speaking: email, Meetup, LinkedIn or Instagram. */
const speak: FaqSegment[] = emailUs()
  ? ["You can ", emailUs()!, " or message us on ", meetup, ", ", social("LinkedIn"), " or ", social("Instagram"), "."]
  : ["Message us on ", meetup, ", ", social("LinkedIn"), " or ", social("Instagram"), "."];
/** Venues, sponsors and partners: email, LinkedIn or Instagram. */
const partner: FaqSegment[] = emailUs()
  ? [emailUs("Email us")!, " or message us on ", social("LinkedIn"), " or ", social("Instagram"), "."]
  : ["Message us on ", social("LinkedIn"), " or ", social("Instagram"), "."];
/** Helping organise and reporting a problem: email (Meetup while no address is set). */
const byEmail = (lead: string): FaqSegment[] => (emailUs() ? [emailUs(lead)!] : [lead[0] === "E" ? "Message us on " : "message us on ", meetup]);

export const FAQ: FaqItem[] = [
  { group: "joining", q: "Is it free?", a: ["Yes, always. Joining the community and coming to our events are both free."] },
  { group: "joining", q: "Who can join? Do I need AI/ML experience?", a: ["Anyone who wants to learn, meet people, build together and grow. Beginners and students are very welcome, and each session’s Meetup page tells you what it covers."] },
  { group: "joining", q: "How do I join?", a: ["Head to ", { text: "our Meetup page", href: site.meetupUrl, external: true }, " and choose Join. All you need is a free Meetup account, and Meetup will email you when a new session is announced."] },
  { group: "joining", q: "Is logging in here the same as joining on Meetup?", a: ["No. Meetup is where you join the group and RSVP to events. Logging in opens your own dashboard on this website, and you don’t need it to come to an event."] },
  { group: "joining", q: "Do I need an AWS account or a laptop?", a: ["No, you don’t need either. Just come along."] },
  { group: "joining", q: "Are sessions recorded?", a: ["Not always, as some sessions aren’t recorded. If a topic interests you, it’s best to join live."] },
  { group: "joining", q: "Will I get a certificate?", a: ["Not at the moment. Our events are about learning and meeting people, though we may look at certificates in future."] },
  { group: "joining", q: "What language are sessions in?", a: ["English."] },
  { group: "joining", q: "How often do you meet, and where?", a: ["We aim for at least two events a month, virtual and in-person. You’ll find what’s coming up on the ", { text: "Events page", href: "/events" }, "."] },
  { group: "joining", q: "Is this group run by AWS?", a: ["We’re an official AWS User Group. ", { text: "AWS User Groups", href: "https://builder.aws.com/community/user-groups", external: true }, " are led by the community, and AWS supports their leaders with things like access to speakers and content."] },
  { group: "taking-part", q: "How do I apply to speak?", a: ["We’d love to hear from you. Send us your topic, the details and why you’d like to speak. ", ...speak] },
  { group: "taking-part", q: "Can first-time speakers apply?", a: ["Of course. If it’s your first talk, we’ll gladly help you prepare."] },
  { group: "taking-part", q: "How can my company or college offer a venue, sponsor or partner?", a: ["We’d be glad to hear from you. Tell us what you have in mind. ", ...partner] },
  { group: "taking-part", q: "Can I help organise events?", a: ["Yes, we’d love the help. ", ...byEmail("Email us"), " and tell us how you’d like to get involved."] },
  { group: "help", q: "How soon will I hear back?", a: ["We try to reply within 24 to 48 hours on working days."] },
  { group: "help", q: "What if something goes wrong at an event?", a: ["We’re sorry that happened. Please ", ...byEmail("email us"), " about it, with any details or screenshots you have, and we’ll listen. Our proposed ", { text: "Code of Conduct", href: "/code-of-conduct" }, " has more on reporting a problem."] },
];

/** An answer as plain text: what people read, without the links. */
export const faqText = (a: FaqSegment[]) => a.map((s) => (typeof s === "string" ? s : s.text)).join("");

/** The FAQ as plain question and answer pairs, for faqSchema() in lib/seo.ts. */
export const FAQ_PLAIN = FAQ.map((f) => ({ q: f.q, a: faqText(f.a) }));
