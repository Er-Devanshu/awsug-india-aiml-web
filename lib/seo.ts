import type { Metadata } from "next";
import { site } from "./site.ts";
import type { EventItem } from "./events.ts";

const SHARE_IMAGE = { url: "/images/share.png", width: 1200, height: 630, alt: "AWS User Group India AI/ML logo" };

/** Title, description, canonical address and link preview (WhatsApp, LinkedIn, X) for one page. */
export function pageMeta(path: string, title: string, description: string): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", siteName: site.name, locale: "en_IN", url: path, title, description, images: [SHARE_IMAGE] },
    twitter: { card: "summary_large_image", title, description, images: [SHARE_IMAGE] },
  };
}

/** Structured data goes into a <script>; "<" is escaped because event texts come from Meetup. */
export const jsonLd = (data: object) => ({ __html: JSON.stringify(data).replace(/</g, "\\u003c") });

const ORG_ID = `${site.url}/#organization`;

/** Who we are, on every page. */
export const siteSchema = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Organization", "@id": ORG_ID, name: site.name, alternateName: "AWS User Group India AI ML", slogan: site.tagline, description: "An official AWS User Group for AI and machine learning, led by the community and supported by AWS, open to builders and learners across India.", areaServed: { "@type": "Country", name: "India" }, url: site.url, logo: `${site.url}/apple-icon.png`, sameAs: site.socials.map((s) => s.href) },
    { "@type": "WebSite", "@id": `${site.url}/#website`, name: site.name, url: site.url, inLanguage: "en-IN", publisher: { "@id": ORG_ID } },
  ],
};

/** Upcoming events, so search engines can list them with date and place. */
export function eventsSchema(events: EventItem[]) {
  return {
    "@context": "https://schema.org",
    "@graph": events.map((e) => ({
      "@type": "Event",
      name: e.title,
      description: e.summary || undefined,
      startDate: e.startsAt,
      endDate: e.endsAt,
      eventStatus: `https://schema.org/${e.cancelled ? "EventCancelled" : "EventScheduled"}`,
      eventAttendanceMode: `https://schema.org/${e.online ? "Online" : "Offline"}EventAttendanceMode`,
      // In person with no venue from Meetup yet: leave the place out rather than invent one
      location: e.online ? { "@type": "VirtualLocation", url: e.url } : e.location && e.location !== "In person" ? { "@type": "Place", name: e.location, address: e.location } : undefined,
      image: e.image ? [new URL(e.image, site.url).href] : undefined,
      url: e.url,
      organizer: { "@type": "Organization", "@id": ORG_ID, name: site.name, url: site.url },
    })),
  };
}

export const faqSchema = (faq: { q: string; a: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
});
