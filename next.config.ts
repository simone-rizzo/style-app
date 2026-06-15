import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  eslint: {
    // The generated flat ESLint config targets Next 16; skip lint during build.
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "bwbscwsvhpcqflxgcnld.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
};

export default nextConfig;
