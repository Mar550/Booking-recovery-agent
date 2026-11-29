import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // MongoDB plugin / Mongoose docs: keep driver + ODM out of the server bundle (bson top-level await).
  serverExternalPackages: ["mongoose", "mongodb"],
  cacheComponents: true,
  partialPrefetching: true,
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
