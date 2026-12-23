import path from "node:path";
import { config } from "dotenv";
import { defineConfig, env } from "prisma/config";

// Env files live at the monorepo root; .env.local wins over .env (same as Next.js).
const root = path.resolve(import.meta.dirname, "../..");
config({ path: [path.join(root, ".env.local"), path.join(root, ".env")], quiet: true });

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: {
    // Use Neon's *direct* (non-pooled) URL for migrations if you have one.
    url: process.env.DIRECT_URL ?? env("DATABASE_URL"),
  },
});
