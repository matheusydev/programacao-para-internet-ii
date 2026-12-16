import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Na Vercel, com Root Directory, a raiz vira a do repositório e o caminho com "á" derruba o Turbopack.
  outputFileTracingRoot: path.resolve(__dirname),
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    remotePatterns: [{ protocol: "https", hostname: "avatars.githubusercontent.com" }],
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
