import { JetBrains_Mono, Source_Serif_4 } from "next/font/google";

/* The Blogs pages' own faces, loaded only on /blogs and /preview/blogs. Put `blogFonts` on the page root (.bl);
   app/styles/blogs.css reads --font-blog-serif (post text and list titles) and --font-blog-mono (code). Page titles
   stay in the site's Inter. */
const serif = Source_Serif_4({ subsets: ["latin"], display: "swap", variable: "--font-blog-serif", style: ["normal", "italic"] });
const mono = JetBrains_Mono({ subsets: ["latin"], display: "swap", variable: "--font-blog-mono", preload: false });

export const blogFonts = `${serif.variable} ${mono.variable}`;
