import type { MetadataRoute } from "next";
import { site } from "@/lib/site";
import { PAGE_HREF, visiblePages } from "@/lib/pages";
import { takePartLinks } from "@/lib/public-pages";

/** sitemap.xml: the finished pages that are switched on, including the new Take part pages once the Super admin opens them.
    Previews and signed-in pages are never listed. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const slugs = await visiblePages();
  const visible = new Set(slugs.map((slug) => PAGE_HREF[slug]));
  const takePart = takePartLinks(slugs).map((l) => ({ path: l.href, changeFrequency: "weekly" as const, priority: 0.6 }));
  const pages: { path: string; changeFrequency: "daily" | "weekly" | "monthly"; priority: number }[] = [
    { path: "/", changeFrequency: "daily", priority: 1 },
    { path: "/events", changeFrequency: "daily", priority: 0.9 },
    { path: "/about", changeFrequency: "monthly", priority: 0.7 },
    { path: "/contact", changeFrequency: "monthly", priority: 0.6 },
    { path: "/code-of-conduct", changeFrequency: "monthly", priority: 0.4 },
    { path: "/privacy", changeFrequency: "monthly", priority: 0.3 },
  ];
  return [...pages.filter((p) => visible.has(p.path)), ...takePart].map((p) => ({ url: `${site.url}${p.path === "/" ? "" : p.path}`, changeFrequency: p.changeFrequency, priority: p.priority }));
}
