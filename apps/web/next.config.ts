import path from "node:path";
import { loadEnvConfig } from "@next/env";
import type { NextConfig } from "next";

const root = path.join(import.meta.dirname, "../..");
// Env files live at the monorepo root, shared with packages/db (Prisma CLI).
// forceReload (4th arg) is required: Next has already loaded (and cached) apps/web's env.
loadEnvConfig(root, process.env.NODE_ENV !== "production", console, true);

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          // Order pages have their secret id in the URL: never send the path to other sites.
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
  transpilePackages: ["@bestwishes/db", "@bestwishes/video", "@bestwishes/shared"],
  outputFileTracingRoot: root,
  // The video finisher needs the ffmpeg binary and the lettering image at runtime.
  serverExternalPackages: ["ffmpeg-static"],
  outputFileTracingIncludes: {
    "/api/**": ["./public/lettering/**", "../../node_modules/.pnpm/ffmpeg-static@*/node_modules/ffmpeg-static/ffmpeg*"],
  },
};

export default nextConfig;
