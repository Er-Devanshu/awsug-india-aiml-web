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
  /* KPI band. Source: meetup.com/awsaimlindia (group page + past events list), checked 2026-12-10.
     Events hosted = 9 held (the cancelled 24 Oct session not counted). RSVPs = sum of "attendees" on those 9
     (46+33+66+95+169+273+93+151+133 = 1,059; matches lib/past-events.ts).
     Raw values here; lib/format.ts rounds them for display (3,110 -> 3K+, 1,059 -> 1.1K). */
  statsAsOf: "2026-12-10",
  // First letters shown on the Meetup members list (public). Used as avatar initials in the Community panel.
  memberInitials: ["K", "V", "D", "F", "P", "A"],
  stats: [
    { icon: "users", value: 3110, kind: "members", label: "Members", sub: "on Meetup" },
    { icon: "star", value: 4.6, kind: "exact", decimals: 1, label: "Meetup rating", sub: "from 83 ratings, all 4★ or 5★", star: true },
    { icon: "calendar", value: 9, kind: "exact", label: "Events hosted" },
    { icon: "ticket", value: 1059, kind: "rsvps", label: "Event RSVPs", sub: "across those 9 events" },
  ],
} as const;

/* About page. Only real people: the two co-organisers. Other roles are open slots, never made-up names. */
export type Leader = { name: string; initials: string; role: string; linkedin?: string };
export const leaders: Leader[] = [
  { name: "Devanshu Tayal", initials: "DT", role: "Co-organiser" },
  { name: "Priyanka Khatri", initials: "PK", role: "Co-organiser" },
];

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
    name: "Sample Member C", initials: "SC", role: "Data science student", city: "Kochi", tag: "New member",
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

/**
 * "Our focus" on the home page (components/FocusAreas.tsx). Open-ended on purpose: new AWS services join
 * the board as AWS ships them. To add one, add a line to the right `services` list.
 */
export type FocusArea = { icon: string; title: string; text: string; services: string[] };
export const focus: { pipeline: FocusArea[]; guard: FocusArea; loop: FocusArea } = {
  /** The four chips, in the order a real AI app works. */
  pipeline: [
    { icon: "chart", title: "Data & Analytics", text: "Collect, clean and explore the data ML runs on.", services: ["Amazon S3", "AWS Glue", "Amazon Athena"] },
    { icon: "brain", title: "Machine Learning", text: "Train, tune and evaluate models.", services: ["Amazon SageMaker", "SageMaker JumpStart", "SageMaker Canvas"] },
    { icon: "spark", title: "AI & GenAI", text: "Foundation models and RAG over your own data.", services: ["Amazon Bedrock", "Bedrock Knowledge Bases", "Amazon Q"] },
    { icon: "bot", title: "Agents & Automation", text: "Agents that call tools and run workflows.", services: ["Amazon Bedrock Agents", "AWS Step Functions", "AWS Lambda"] },
  ],
  /** The frame around the board. */
  guard: { icon: "shield", title: "Responsible AI", text: "AI that is useful, safe and fair, at every step", services: ["Amazon Bedrock Guardrails", "SageMaker Clarify"] },
  /** The loop under the pipeline. */
  loop: { icon: "cloud", title: "Cloud & MLOps", text: "Deploy, monitor and retrain, reliably and cost-aware", services: ["SageMaker Pipelines", "SageMaker Model Monitor", "Amazon CloudWatch"] },
};
