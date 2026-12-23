import { createHash } from "node:crypto";
import { prisma } from "@bestwishes/db";
import { PREVIEW_LIMIT_PER_HOUR } from "./env";

export function hashIp(headers: Headers): string | null {
  const ip = headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? headers.get("x-real-ip");
  if (!ip) return null;
  return createHash("sha256").update(`wishyclips:${ip}`).digest("hex");
}

/** Free previews cost real money: cap new drafts per IP per hour. */
/** `included`: how many of the counted drafts belong to the current request. */
export async function isPreviewRateLimited(ipHash: string | null, included = 0): Promise<boolean> {
  if (!ipHash || PREVIEW_LIMIT_PER_HOUR <= 0) return false;
  const count = await prisma.wish.count({
    where: { ipHash, createdAt: { gte: new Date(Date.now() - 60 * 60 * 1000) } },
  });
  return count - included >= PREVIEW_LIMIT_PER_HOUR;
}
