import type { NextConfig } from "next";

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
      { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'" },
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
