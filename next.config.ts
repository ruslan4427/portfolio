import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // The claude-shiploop case moved to /tools in Sprint 16. Google still
      // ranked the old URL (position ~1.5), so keep the signal (spec 34).
      { source: "/work/claude-shiploop", destination: "/tools", permanent: true },
    ];
  },
};

export default nextConfig;
