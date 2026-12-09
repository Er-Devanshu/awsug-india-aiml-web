/**
 * Cover images for event cards on /events (16:9).
 *
 * Order: a manual override here (by Meetup event ID) → `image` on a past event (lib/past-events.ts) →
 * the event's own preview image (og:image) from its public Meetup page → a branded fallback cover.
 * Reading og:image was approved by Devanshu (9 Dec 2026): one request per event per day (cached 24 h),
 * a short timeout, a plain User-Agent, and nothing else is taken from the page.
 * Put local images in public/images/events/ and reference them as "/images/events/<file>".
 */
export const IMAGE_OVERRIDES: Record<string, string> = {
  // Past events: local copies of each event's Meetup banner (saved 10 Dec 2026; past banners don't change).
  "316513904": "/images/events/316513904.jpg", // Combining S3 Vectors and S3 Annotations…
  "316381111": "/images/events/316381111.jpg", // Interoperable Voice AI for Healthcare…
  "316381250": "/images/events/316381250.jpg", // AI in Motion…
  "316894184": "/images/events/316894184.jpg", // AWS Community Carnival
  "316429773": "/images/events/316429773.jpg", // What Is My Agent Actually Doing? (cancelled)
  "316267631": "/images/events/316267631.jpg", // The Bedrock Console, End to End…
  "316277663": "/images/events/316277663.jpg", // Generative AI: From Fundamentals to AWS
  "315915415": "/images/events/315915415.jpg", // Simplifying Cloud Migration…
  "315430161": "/images/events/315430161.jpg", // Independence Day Special…
  "315544323": "/images/events/315544323.jpg", // AI for Security Beginners…
};

const MEETUP_IMAGE_HOST = "https://secure.meetupstatic.com/";

/** The numeric event ID in a Meetup event link, or undefined for other links (e.g. the Past list). */
export function meetupEventId(url: string): string | undefined {
  return /meetup\.com\/[^/]+\/events\/(\d+)/.exec(url)?.[1];
}

/** Pull og:image out of an HTML page, accepting only Meetup's image host. */
export function ogImageFrom(html: string): string | undefined {
  const tag = /<meta[^>]+property=["']og:image["'][^>]*>/i.exec(html)?.[0];
  const src = tag && /content=["']([^"']+)["']/i.exec(tag)?.[1];
  return src && src.startsWith(MEETUP_IMAGE_HOST) ? src.replace(/&amp;/g, "&") : undefined;
}

async function fetchOgImage(url: string): Promise<string | undefined> {
  try {
    const res = await fetch(url, {
      next: { revalidate: 86400 },
      signal: AbortSignal.timeout(6000),
      headers: { "user-agent": "AWSUGIndiaAIML-website/1.0", accept: "text/html" },
    } as RequestInit);
    return res.ok ? ogImageFrom(await res.text()) : undefined;
  } catch {
    return undefined; // the card shows the branded cover instead
  }
}

/** Cover for one event, or undefined for the branded fallback. Never throws. */
export async function coverFor(e: { url: string; image?: string }): Promise<string | undefined> {
  const id = meetupEventId(e.url);
  if (id && IMAGE_OVERRIDES[id]) return IMAGE_OVERRIDES[id];
  if (e.image) return e.image;
  return id ? fetchOgImage(e.url) : undefined;
}
