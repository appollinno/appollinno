import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Self-contained server bundle for the Docker image (see Dockerfile).
  output: "standalone",
  // This app lives in a sub-folder of a repo with its own lockfile: pin the root.
  turbopack: { root: import.meta.dirname },
  outputFileTracingRoot: import.meta.dirname,
  // Never ship the local database, uploads or workbooks inside the build output.
  outputFileTracingExcludes: { "*": ["./data/**/*", "./**/*.xlsx"] },
  // exceljs is a large CommonJS library only used on the server (Excel import).
  serverExternalPackages: ["exceljs"],
  experimental: {
    serverActions: {
      // Inventory workbooks can be a few MB (30+ monthly sheets).
      bodySizeLimit: "25mb",
    },
  },
};

export default nextConfig;
