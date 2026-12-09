// Site content for Release 1. Facts are Confirmed unless marked otherwise.
export const site = {
  name: "AWS User Group India AI/ML",
  meetupUrl: "https://www.meetup.com/awsaimlindia/",
  nav: [
    { label: "About", href: "/about" },
    { label: "Events", href: "/events" },
    { label: "Challenges", href: "/challenges" },
  ],
  meetupMembersUrl: "https://www.meetup.com/awsaimlindia/members/",
  // Official group accounts (confirmed by the organisers, 8 Dec 2026). Icons: components/BrandIcon.tsx.
  socials: [
    { label: "Meetup", href: "https://www.meetup.com/awsaimlindia/", icon: "meetup" },
    { label: "LinkedIn", href: "https://www.linkedin.com/company/aws-user-group-india-ai-ml/", icon: "linkedin" },
    { label: "Instagram", href: "https://www.instagram.com/aws_ug_india_aiml/", icon: "instagram" },
  ],
  /* KPI band. Source: meetup.com/awsaimlindia (group page + past events list), read 2026-12-08.
     Events hosted = 9 held (1 cancelled event not counted). RSVPs = sum of "attendees" on those 9.
     Raw values here; lib/format.ts rounds them for display (3,092 -> 3K+, 1,059 -> 1.1K). */
  statsAsOf: "2026-12-08",
  statsSource: "Meetup",
  // First letters shown on the Meetup members list (public). Used as avatar initials in the Community panel.
  memberInitials: ["K", "V", "D", "F", "P", "A"],
  stats: [
    { icon: "users", value: 3092, kind: "members", label: "Members", sub: "on Meetup" },
    { icon: "star", value: 4.6, kind: "exact", decimals: 1, label: "Meetup rating", sub: "from 83 ratings, all 4★ or 5★", star: true },
    { icon: "calendar", value: 9, kind: "exact", label: "Events hosted", sub: "since July 2026" },
    { icon: "ticket", value: 1059, kind: "rsvps", label: "Event RSVPs", sub: "across those 9 events" },
  ],
} as const;

export type NextEvent = {
  title: string;
  startsAt: string; // ISO 8601 with offset
  location: string; // "Online" or a city
  url: string;
};

// SAMPLE until the Meetup sync lands. Soonest first.
export async function getUpcomingEvents(): Promise<NextEvent[]> {
  return [
    { title: "Sample: MLOps pipelines on AWS, from notebook to production", startsAt: "2026-12-17T19:00:00+05:30", location: "Online", url: site.meetupUrl },
    { title: "Sample: Generative AI apps with Amazon Bedrock", startsAt: "2027-01-07T19:00:00+05:30", location: "Online", url: site.meetupUrl },
    { title: "Sample: Hands-on workshop, data science on SageMaker", startsAt: "2027-01-24T10:30:00+05:30", location: "Ahmedabad", url: site.meetupUrl },
  ];
}

export type Testimonial = { quote: string; name: string; initials: string; role: string; city: string; tag: string };

// SAMPLE testimonials. Real quotes are added only with members' permission.
export const testimonials: Testimonial[] = [
  {
    quote: "I gave my first ever talk here. The questions from the community taught me more than the prep did, and three people messaged me afterwards to pair on the demo.",
    name: "Sample Member A", initials: "SA", role: "ML engineer", city: "Bengaluru", tag: "First-time speaker",
  },
  {
    quote: "The Bedrock workshop finally made RAG click for me. I shipped a small internal tool the week after.",
    name: "Sample Member B", initials: "SB", role: "Backend developer", city: "Pune", tag: "Attended 6 sessions",
  },
  {
    quote: "Friendly, practical and zero gatekeeping. Ask a beginner question and someone walks you through it.",
    name: "Sample Member C", initials: "SC", role: "Data science student", city: "Ahmedabad", tag: "New member",
  },
  {
    quote: "Mentoring at the SageMaker workshop was the most fun I have had teaching. Everyone left with a working endpoint.",
    name: "Sample Member D", initials: "SD", role: "Solutions architect", city: "Hyderabad", tag: "Workshop mentor",
  },
  {
    quote: "I came for the MLOps talks and stayed for the people. Half my network in Indian AI/ML started at these meetups.",
    name: "Sample Member E", initials: "SE", role: "MLOps lead", city: "Chennai", tag: "Regular since day one",
  },
];
