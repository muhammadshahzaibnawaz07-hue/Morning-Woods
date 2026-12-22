import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    // Local prototype photos stay in /public/photos. Remote hosts are added
    // when ImgBB / Supabase storage is connected.
    remotePatterns: [
      { protocol: "https", hostname: "i.ibb.co" },
      { protocol: "https", hostname: "*.ibb.co" }
    ]
  }
};

export default nextConfig;
