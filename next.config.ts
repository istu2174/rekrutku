import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The landing and privacy pages are static HTML built on the taste-skill kit (public/).
  async rewrites() {
    return [
      { source: "/", destination: "/landing.html" },
      { source: "/privasi", destination: "/privasi.html" },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
