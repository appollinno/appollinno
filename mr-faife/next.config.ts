import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    // this app is nested inside another repo; pin the root so Turbopack does
    // not walk up and pick the parent project's lockfile
    root: __dirname,
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;
