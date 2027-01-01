import type { NextConfig } from "next";

const backendHost = process.env.BACKEND_HOST;

const nextConfig: NextConfig = {
  outputFileTracingRoot: process.cwd(),
  async rewrites() {
    if (!backendHost) return [];

    return [{
      source: "/api/v1/:path*",
      destination: `http://${backendHost}/api/v1/:path*`,
    }];
  },
};

export default nextConfig;
