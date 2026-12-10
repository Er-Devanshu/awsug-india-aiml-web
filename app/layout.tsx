import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { site } from "@/lib/site";
import { BrandIcon } from "@/components/BrandIcon";

const inter = Inter({ subsets: ["latin"], display: "swap", variable: "--font-inter" });

export const metadata: Metadata = {
  title: "AWS User Group India AI/ML · Learn, build and share AI/ML on AWS",
  description: "A free, volunteer-run community of 3,000+ builders learning AI, ML and generative AI on AWS through online and in-person events across India.",
};
export const viewport: Viewport = { themeColor: "#FBF6EF" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={inter.variable}>
      <body>
        <a href="#main" className="skip">Skip to content</a>
        <SiteHeader />
        <main id="main">{children}</main>
        <footer className="site-footer bg-charcoal-950 py-8 text-[13px] text-stone-300">
          <div className="wrap flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-col gap-1">
              <span>© 2026 AWS User Group India AI/ML. Community-run.</span>
              <a href={site.network.url} target="_blank" rel="noopener" className="text-stone-400 hover:text-white hover:underline">Part of the {site.network.name} on Meetup</a>
            </div>
            <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <Link href="/code-of-conduct" className="hover:text-white hover:underline">Code of Conduct</Link>
              {site.socials.map((s) => (
                <a key={s.label} href={s.href} target="_blank" rel="noopener" className="inline-flex items-center gap-2 hover:text-white hover:underline">
                  <BrandIcon name={s.icon} className="size-[18px]" />{s.label}
                </a>
              ))}
            </nav>
            <span>Not an official AWS website.</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
