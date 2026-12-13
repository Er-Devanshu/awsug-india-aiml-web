import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Event covers on /events come from each Meetup event's preview image (lib/event-images.ts).
  images: { qualities: [75, 90], remotePatterns: [{ protocol: "https", hostname: "secure.meetupstatic.com", pathname: "/photos/**" }] },
  // Challenges is hidden until it is ready. To show it: remove this redirect and add the page to the menu in lib/site.ts.
  redirects: async () => [{ source: "/challenges", destination: "/", permanent: false }],
};

export default nextConfig;
