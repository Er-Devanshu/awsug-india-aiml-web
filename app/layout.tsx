import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { THEME_SCRIPT } from "@/lib/theme";
import { jsonLd, siteSchema } from "@/lib/seo";
import { site } from "@/lib/site";
import { loginEnabled } from "@/lib/auth-config";
import { PAGE_HREF, visiblePages } from "@/lib/pages";
import { NEW_PUBLIC_PAGES, NEW_PAGE_HREF, NEW_PAGE_LABEL, previewAllowed, takePartLinks } from "@/lib/public-pages";

const inter = Inter({ subsets: ["latin"], display: "swap", variable: "--font-inter" });

/* Title, description and link preview are set per page (lib/seo.ts). */
export const metadata: Metadata = {
  metadataBase: new URL(site.url),
};
export const viewport: Viewport = { themeColor: "#FBF6EF" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Pages the Super admin switched off leave the menu and footer (read without cookies, cached 5 minutes).
  const visible = await visiblePages();
  const on = (href: string) => visible.some((slug) => PAGE_HREF[slug] === href);
  // "Take part": the new pages the Super admin switched on. On a local preview machine, /preview/* shows them all.
  const takePart = takePartLinks(visible).map(({ label, href }) => ({ label, href }));
  const previewTakePart = previewAllowed() ? NEW_PUBLIC_PAGES.map((p) => ({ label: NEW_PAGE_LABEL[p], href: `/preview${NEW_PAGE_HREF[p]}` })) : null;
  return (
    <html lang="en-IN" className={inter.variable} suppressHydrationWarning>
      <body>
        {/* Sets the saved theme before anything is painted, so a dark-mode visitor never sees a flash of cream. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(siteSchema)} />
        <a href="#main" className="skip">Skip to content</a>
        <SiteHeader nav={site.nav.filter((n) => on(n.href))} takePart={takePart} previewTakePart={previewTakePart} login={loginEnabled()} />
        <main id="main">{children}</main>
        <SiteFooter coc={on("/code-of-conduct")} privacy={on("/privacy")} />
      </body>
    </html>
  );
}
