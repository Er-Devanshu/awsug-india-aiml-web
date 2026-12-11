import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

/** sitemap.xml: the finished pages. Challenges stays out until it's more than a "coming soon" page. */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages: { path: string; changeFrequency: "daily" | "weekly" | "monthly"; priority: number }[] = [
    { path: "/", changeFrequency: "daily", priority: 1 },
    { path: "/events", changeFrequency: "daily", priority: 0.9 },
    { path: "/about", changeFrequency: "monthly", priority: 0.7 },
    { path: "/contact", changeFrequency: "monthly", priority: 0.6 },
    { path: "/code-of-conduct", changeFrequency: "monthly", priority: 0.4 },
  ];
  return pages.map((p) => ({ url: `${site.url}${p.path === "/" ? "" : p.path}`, lastModified: new Date(), changeFrequency: p.changeFrequency, priority: p.priority }));
}
