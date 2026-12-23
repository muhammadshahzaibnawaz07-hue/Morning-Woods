import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

export default function nextConfig(phase: string): NextConfig {
  return {
    // Keep development modules separate from production build output.
    distDir: phase === PHASE_DEVELOPMENT_SERVER ? ".next-dev" : ".next",
    reactStrictMode: true,
    images: {
      remotePatterns: [
        { protocol: "https", hostname: "i.ibb.co" },
        { protocol: "https", hostname: "*.ibb.co" }
      ]
    }
  };
}
