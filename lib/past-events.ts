/**
 * Past events, the hand-kept fallback. The site reads the live list every 10 minutes from Meetup's Past events page
 * (lib/meetup-page.ts) and merges it with this file: Meetup wins for title, date, venue, RSVPs and status;
 * this file adds what Meetup lacks (recording, slides, image) and keeps events Meetup no longer lists.
 * Source: the group's Past events list on Meetup (meetup.com/awsaimlindia/events/?type=past), checked 2026-12-10.
 * Titles, dates (IST), format, venue, status and the "attendees" count are as Meetup shows them (emoji removed).
 * Format rule: Online only when Meetup marks the event "Online"; otherwise in person, with the venue.
 * Upcoming events that end move to the past automatically (lib/events.ts); add them here when convenient
 * so they keep showing after they drop out of the feed.
 */
export type PastEvent = {
  title: string;
  startsAt: string; // ISO 8601, IST
  online: boolean;
  location: string; // "Online" or the venue
  attendees?: number;
  url: string;
  cancelled?: boolean;
  recording?: string; // link to a recording, if one exists
  slides?: string; // link to slides, if they exist
  image?: string; // 16:9 cover in public/images/events/, e.g. "/images/events/carnival.jpg"
};

const ev = (id: string) => `https://www.meetup.com/awsaimlindia/events/${id}/`;

export const pastEvents: PastEvent[] = [
  { title: "Combining S3 Vectors and S3 Annotations to Build an Intelligent Audit System", startsAt: "2026-12-01T18:30:00+05:30", online: true, location: "Online", attendees: 44, url: ev("316513904") },
  { title: "Interoperable Voice AI for Healthcare: From Speech to Clinical Intelligence", startsAt: "2026-11-29T17:00:00+05:30", online: true, location: "Online", attendees: 32, url: ev("316381111") },
  { title: "AI in Motion: Streaming Intelligence with Agentic AI on AWS", startsAt: "2026-11-15T19:00:00+05:30", online: true, location: "Online", attendees: 66, url: ev("316381250") },
  { title: "AWS Community Carnival", startsAt: "2026-10-25T15:00:00+05:30", online: false, location: "Four Points by Sheraton, Ahmedabad", attendees: 95, url: ev("316894184") },
  { title: "What Is My Agent Actually Doing?", startsAt: "2026-10-24T10:00:00+05:30", online: true, location: "Online", attendees: 62, url: ev("316429773"), cancelled: true },
  { title: "The Bedrock Console, End to End: Discover, Build, Assess, Configure", startsAt: "2026-10-02T17:00:00+05:30", online: true, location: "Online", attendees: 169, url: ev("316267631") },
  { title: "Generative AI: From Fundamentals to AWS", startsAt: "2026-09-19T18:00:00+05:30", online: true, location: "Online", attendees: 273, url: ev("316277663") },
  { title: "Simplifying Cloud Migration: AWS Transform and KIRO Enables Seamless VMware Exit", startsAt: "2026-09-05T20:30:00+05:30", online: true, location: "Online", attendees: 93, url: ev("315915415") },
  { title: "Independence Day Special: Securing AI Agents on AWS", startsAt: "2026-08-15T11:00:00+05:30", online: true, location: "Online", attendees: 151, url: ev("315430161") },
  { title: "AI for Security Beginners: Detect, Analyze & Respond with Amazon Bedrock", startsAt: "2026-07-21T10:00:00+05:30", online: false, location: "Queen's University Belfast, GIFT City Campus, Gandhinagar", attendees: 133, url: ev("315544323") },
];
