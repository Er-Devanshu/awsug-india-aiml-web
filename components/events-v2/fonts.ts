import { Bricolage_Grotesque, Caveat, JetBrains_Mono } from "next/font/google";

/*
 * The Events page's own faces, loaded only on /events (this file is imported only by app/events/page.tsx and the
 * components here). Put `eventsFonts` on the page root (.evx2); app/styles/events-v2.css maps them to --font-display
 * and --font-mono there, so no other page changes.
 */
/** Headings. Variable font: weights 600–800 and the optical size axis. */
const bricolage = Bricolage_Grotesque({ subsets: ["latin"], display: "swap", variable: "--font-bricolage", axes: ["opsz"] });
/** Countdown digits, counts. Not preloaded. */
const mono = JetBrains_Mono({ subsets: ["latin"], display: "swap", variable: "--font-jetbrains", preload: false });
/** The handwritten "Next up!" note. Not preloaded; set with `hand.className`. */
export const hand = Caveat({ subsets: ["latin"], weight: ["700"], display: "swap", preload: false, variable: "--font-hand" });

export const eventsFonts = `${bricolage.variable} ${mono.variable}`;
