import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { THEME_SCRIPT } from "@/lib/theme";
import { site } from "@/lib/site";

const inter = Inter({ subsets: ["latin"], display: "swap", variable: "--font-inter" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: "AWS User Group India AI/ML · Learn, build and share AI/ML on AWS",
  description: "The official website of AWS User Group India AI/ML: a free, community-run group of 3,000+ builders learning AI, ML and generative AI on AWS through online and in-person events across India.",
};
export const viewport: Viewport = { themeColor: "#FBF6EF" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={inter.variable} suppressHydrationWarning>
      <body>
        {/* Sets the saved theme before anything is painted, so a dark-mode visitor never sees a flash of cream. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <a href="#main" className="skip">Skip to content</a>
        <SiteHeader />
        <main id="main">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
