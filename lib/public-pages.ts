/* The new public pages (Blogs, Challenges, Hackathons, Rewards Hub). Rewards Hub (/rewards; database slug kept as
   "results", so the database needs no change) holds the streak board, published results, how swag works and the
   streak levels; /results, /streaks and /swag redirect there (next.config.ts). Each one is off for the public until the
   Super admin switches it on (site_pages, read through visiblePages()): 404 and out of the menu, footer and sitemap.
   The sample-content previews live at /preview/<page> and open only where previewAllowed() (LOCAL_PREVIEW=true). */
import { visiblePages } from "./pages.ts";
import { previewAllowed } from "./dashboard.ts";

export const NEW_PUBLIC_PAGES = ["blogs", "challenges", "hackathons", "results"] as const;
export type NewPublicPage = (typeof NEW_PUBLIC_PAGES)[number];

export const NEW_PAGE_HREF: Record<NewPublicPage, string> = {
  blogs: "/blogs", challenges: "/challenges", hackathons: "/hackathons", results: "/rewards",
};
export const NEW_PAGE_LABEL: Record<NewPublicPage, string> = {
  blogs: "Blogs", challenges: "Challenges", hackathons: "Hackathons", results: "Rewards Hub",
};

/** True when the Super admin has switched this page on. Page components call notFound() otherwise. */
export const isOpen = (slug: NewPublicPage, visible: string[]) => visible.includes(slug);

export async function pageIsOpen(slug: NewPublicPage, env: Record<string, string | undefined> = process.env): Promise<boolean> {
  return isOpen(slug, await visiblePages(env));
}

/** The "Take part" menu: only the new pages that are on, in a fixed order. */
export const takePartLinks = (visible: string[]) =>
  NEW_PUBLIC_PAGES.filter((p) => visible.includes(p)).map((p) => ({ slug: p, label: NEW_PAGE_LABEL[p], href: NEW_PAGE_HREF[p] }));

/** Previews (/preview/*): local only, with sample content. */
export { previewAllowed };
