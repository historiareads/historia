import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { hostname: 'images.unsplash.com' },
      { hostname: 'i.pravatar.cc' },
      // Cloudflare R2 public URL — add when R2 is set up
    ],
  },
};

export default nextConfig;
