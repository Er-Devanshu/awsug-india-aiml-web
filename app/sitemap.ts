import type { MetadataRoute } from "next";
import { site } from "@/lib/site";
import { PAGE_HREF, visiblePages } from "@/lib/pages";

/** sitemap.xml: the finished pages that are switched on. Challenges is hidden for now (next.config.ts). Signed-in pages are never listed. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const visible = new Set((await visiblePages()).map((slug) => PAGE_HREF[slug]));
  const pages: { path: string; changeFrequency: "daily" | "weekly" | "monthly"; priority: number }[] = [
    { path: "/", changeFrequency: "daily", priority: 1 },
    { path: "/events", changeFrequency: "daily", priority: 0.9 },
    { path: "/about", changeFrequency: "monthly", priority: 0.7 },
    { path: "/contact", changeFrequency: "monthly", priority: 0.6 },
    { path: "/code-of-conduct", changeFrequency: "monthly", priority: 0.4 },
    { path: "/privacy", changeFrequency: "monthly", priority: 0.3 },
  ];
  return pages.filter((p) => visible.has(p.path)).map((p) => ({ url: `${site.url}${p.path === "/" ? "" : p.path}`, changeFrequency: p.changeFrequency, priority: p.priority }));
}
