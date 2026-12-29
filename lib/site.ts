// Site content for Release 1. Facts are Confirmed unless marked otherwise.
export const site = {
  name: "AWS User Group India AI/ML",
  /** The group's tagline, approved by Devanshu on 27 Dec 2026 for use across the site. */
  tagline: "Come curious. Build AI on AWS. Pass it on.",
  meetupUrl: "https://www.meetup.com/awsaimlindia/",
  /* The live address, used by robots.txt, sitemap.xml and link previews. Set NEXT_PUBLIC_SITE_URL in Vercel's
     environment variables (e.g. https://awsug-india-aiml-web.vercel.app); until then it's the local dev address. */
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
  /* The community's public contact email (given by Devanshu on 25 Dec 2026). Empty turns the Email button back to "soon". */
  contactEmail: "awsusergroupindiaaiml@gmail.com",
  /* The Meetup Pro network the group belongs to (our Meetup page links to it; checked 10 Dec 2026). */
  network: { name: "Global AWS User Group Community", url: "https://www.meetup.com/pro/global-aws-user-group-community/" },
  /* The footer's community link: AWS's own page listing User Groups worldwide. */
  awsCommunity: { name: "Part of the Global AWS Community", url: "https://builder.aws.com/community/user-groups" },
  /** Header "Log in" button text. It shows only while member sign-in is on (lib/auth-config.ts). */
  login: { label: "Log in", href: "/login" },
  nav: [
    { label: "About", href: "/about" },
    { label: "Events", href: "/events" },
    { label: "Contact", href: "/contact" },
  ],
  // Official group accounts (confirmed by the community leaders, 8 Dec 2026). Icons: components/BrandIcon.tsx.
  socials: [
    { label: "Meetup", href: "https://www.meetup.com/awsaimlindia/", icon: "meetup" },
    { label: "LinkedIn", href: "https://www.linkedin.com/company/aws-user-group-india-ai-ml/", icon: "linkedin" },
    { label: "Instagram", href: "https://www.instagram.com/aws_ug_india_aiml/", icon: "instagram" },
  ],
  /* Home KPI strip fallback: members and rating are read hourly from the Meetup group page (lib/meetup-page.ts);
     these hand-entered values (checked 2026-12-27) show only if that page can't be read.
     lib/format.ts rounds members for display (3,121 -> 3,100+ / 3.1K+; 3,195 -> 3,200+). */
  community: { members: 3369, rating: 4.6, ratings: 87 },
  /* Home testimonials ("In their words"). Off until real quotes are collected with members' permission;
     while off, the section, its quotes and its images are not on the page at all. */
  showTestimonials: false,
} as const;

/* Only real people: two Community Leaders and five in the Organising Team (titles from Devanshu, 28 Dec 2026)
   for technical work and creatives (Devanshu, 28 Dec 2026). Other roles are open slots, never made-up names. */
/* `photo`: cut out on a transparent background (public/images/), so the colour behind it follows the theme. Without one, the frame shows the initials. */
/* `story`: two short sentences on what each person does (Devanshu, 28 Dec 2026). `link` turns those words of the story into a link.
   `scene`: which world the person stands in (colour and icon of the person's card in components/about/team-f/TeamShowcase.tsx). Devanshu's story: 28 Dec 2026. */
export type LeaderScene = "tech" | "plan" | "backstage" | "games" | "virtual" | "cloud" | "design";
type Leader = { name: string; initials: string; role: string; photo?: string; story: string; link?: { text: string; href: string }; scene: LeaderScene };
export const leaders: Leader[] = [
  {
    name: "Devanshu Tayal", initials: "DT", role: "Community Leader", scene: "tech",
    story: "Devanshu leads everything technical, from session topics and speakers to this website. Have an idea for a talk? Say hello.",
    link: { text: "Say hello", href: "/contact" },
    photo: "/images/team-f-portraits/devanshu.webp",
  },
  {
    name: "Priyanka Khatri", initials: "PK", role: "Community Leader", scene: "plan",
    story: "Priyanka turns every event from a long list into a finished day: venue, budget, swag and the plan from start to finish. By the time you walk in, it's all in place.",
  },
  {
    name: "Harsh Khatri", initials: "HK", role: "Organising Team", scene: "backstage",
    story: "Harsh runs what happens behind the scenes, so the event you see keeps moving. The posts on our social channels come from Harsh too.",
    photo: "/images/team-f-portraits/harsh.webp",
  },
  {
    name: "Shyamal Joshi", initials: "SJ", role: "Organising Team", scene: "games",
    story: "When a room full of strangers starts laughing together, it's probably one of Shyamal's games. The fun carries on over on our Instagram.",
    photo: "/images/team-f-portraits/shyamal.webp",
  },
  {
    name: "Hitesh Solanki", initials: "HS", role: "Organising Team", scene: "virtual",
    story: "Hitesh keeps our virtual events running smoothly for everyone joining from home. The community's story on LinkedIn is told by Hitesh too.",
    photo: "/images/team-f-portraits/hitesh.webp",
  },
  {
    name: "Nidhi Thakore", initials: "NT", role: "Organising Team", scene: "cloud",
    story: "Nidhi plans our sessions, brings in the technical talks and helps build this platform. She also looks after our challenges, hackathons and learning series.",
    photo: "/images/team-f-portraits/nidhi.webp",
  },
  {
    name: "Maitry Patel", initials: "MP", role: "Organising Team", scene: "design",
    story: "Maitry creates everything visual for the community, from social media posts and event banners to UI and UX design. She also builds our learning series together with Nidhi.",
    photo: "/images/team-f-portraits/maitry.webp",
  },
];

/** `tag` shows at the top of the card, with a star. */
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
    { icon: "brain", title: "Machine Learning", text: "Train, tune and evaluate models.", services: ["Amazon SageMaker AI", "SageMaker JumpStart", "SageMaker Canvas"] },
    { icon: "spark", title: "AI & GenAI", text: "Use ready-made AI models and let them answer from your own data (RAG).", services: ["Amazon Bedrock", "Bedrock Knowledge Bases", "Amazon Q"] },
    { icon: "bot", title: "Agents & Automation", text: "Agents that call tools and run workflows.", services: ["Amazon Bedrock Agents", "AWS Step Functions", "AWS Lambda"] },
  ],
  /** The frame around the board. */
  guard: { icon: "shield", title: "Responsible AI", text: "AI that is useful, safe and fair, at every step", services: ["Amazon Bedrock Guardrails", "SageMaker Clarify"] },
  /** The loop under the pipeline. */
  loop: { icon: "cloud", title: "Cloud & MLOps", text: "Deploy, monitor and retrain models, with costs under control", services: ["SageMaker Pipelines", "SageMaker Model Monitor", "Amazon CloudWatch"] },
};

/**
 * One plain line per service for the home page map (at most 8 words, from AWS's own description of it). A service
 * without a line here just shows its name, so a new service in `focus` needs no entry.
 */
export const serviceNotes: Record<string, string> = {
  "Amazon S3": "Object storage for any amount of data",
  "AWS Glue": "Serverless data integration",
  "Amazon Athena": "SQL queries on data in Amazon S3",
  "Amazon SageMaker AI": "Build, train and deploy ML models",
  "SageMaker JumpStart": "Hub of pretrained models and ML solutions",
  "SageMaker Canvas": "Build ML models without writing code",
  "Amazon Bedrock": "Foundation models through a single API",
  "Bedrock Knowledge Bases": "Managed RAG over your own data",
  "Amazon Q": "Generative AI assistant for work",
  "Amazon Bedrock Agents": "Agents that run multistep tasks",
  "AWS Step Functions": "Visual workflows that coordinate AWS services",
  "AWS Lambda": "Run code without managing servers",
  "Amazon Bedrock Guardrails": "Safeguards for generative AI applications",
  "SageMaker Clarify": "Detect bias and explain model predictions",
  "SageMaker Pipelines": "Automate ML workflows end to end",
  "SageMaker Model Monitor": "Monitor model quality in production",
  "Amazon CloudWatch": "Monitor AWS resources and applications",
};
