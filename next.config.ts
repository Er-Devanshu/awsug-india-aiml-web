import type { NextConfig } from "next";

/* Content-Security-Policy. Most public pages are static (cached at the edge), so a per-request nonce would force every
   page to render on demand (node_modules/next/dist/docs/app/guides/content-security-policy.md). Instead scripts may
   come only from this site plus the inline scripts Next.js and the theme/sidebar snippets write ('unsafe-inline'
   for inline, never 'unsafe-eval' outside `next dev`). Every other source is listed:
   - connect: Supabase (REST, auth, storage, realtime) from the browser for sign-in, photos and the authenticator step
   - img: Meetup covers, member photos in Supabase storage, GitHub/Google/LinkedIn sign-in photos, photo editor (blob:)
     and authenticator QR codes (data:). */
const dev = process.env.NODE_ENV === "development";
const CSP = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://secure.meetupstatic.com https://*.supabase.co https://avatars.githubusercontent.com https://*.googleusercontent.com https://media.licdn.com",
  "font-src 'self' data:",
  `connect-src 'self' https://*.supabase.co wss://*.supabase.co${dev ? " ws: http://localhost:* http://127.0.0.1:*" : ""}`,
  "frame-src 'none'",
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  "media-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  productionBrowserSourceMaps: false, // never publish source maps
  headers: async () => [{
    source: "/:path*",
    headers: [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      { key: "Content-Security-Policy", value: CSP },
      { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
    ],
  }],
  // Event covers on /events come from each Meetup event's preview image (lib/event-images.ts).
  images: { qualities: [75], remotePatterns: [{ protocol: "https", hostname: "secure.meetupstatic.com", pathname: "/photos/**" }] },
  // Challenges is hidden until it is ready. To show it: remove this redirect and add the page to the menu in lib/site.ts.
  redirects: async () => [{ source: "/challenges", destination: "/", permanent: false }],
};

export default nextConfig;
