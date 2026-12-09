import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Event covers on /events come from each Meetup event's preview image (lib/event-images.ts).
  images: { remotePatterns: [{ protocol: "https", hostname: "secure.meetupstatic.com", pathname: "/photos/**" }] },
};

export default nextConfig;
