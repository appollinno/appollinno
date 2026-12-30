import { networkInterfaces } from "node:os";
import type { NextConfig } from "next";

// Next.js ignores other devices in development unless their address is listed.
// Allowing this machine's own addresses lets a phone on the same Wi-Fi open the
// "Network" URL that `npm run dev` prints.
const ownAddresses = Object.values(networkInterfaces())
  .flat()
  .flatMap((net) => (net && net.family === "IPv4" && !net.internal ? [net.address] : []));

const nextConfig: NextConfig = {
  allowedDevOrigins: ownAddresses,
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
