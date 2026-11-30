import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Place photos are plain URLs typed in by admins, so allow any https host.
    remotePatterns: [{ protocol: "https", hostname: "**" }],
  },
};

export default nextConfig;
